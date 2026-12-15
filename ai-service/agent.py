"""MiniGo AI Shopping Agent: Hỗ trợ LLM Function Calling (Gemini/OpenAI) và Local Smart Mode."""

import json
import os
import re
from typing import Any, Dict, List, Optional
import httpx

from rag_store import retrieve_policy_context, expand_search_terms
from tools_client import BackendToolsClient

SYSTEM_PROMPT = """Bạn là MiniGo AI – Trợ lý mua sắm thông minh chuyên trách mọi nhu cầu trong siêu thị mini MiniGo (cam kết giao nhanh trong 2 giờ).

PHẠM VI PHỤC VỤ:
- Tư vấn, tìm kiếm, so sánh mọi sản phẩm trong siêu thị (sữa, đồ uống, thực phẩm tươi, đồ ăn sáng/tối, ăn vặt, đồ gia dụng).
- Hiểu mọi nhu cầu tự nhiên: ăn kiêng/ít đường, đồ cho trẻ em, người bận rộn, gợi ý thực đơn/công thức nấu ăn kèm nguyên liệu đang bán tại MiniGo, gợi ý combo theo ngân sách (100K, 200K, 500K...).
- Kiểm tra tồn kho thực tế theo chi nhánh, gợi ý sản phẩm thay thế khi hết hàng, tính tiền/mã giảm giá (MINIGO2H, SANGKHOE10), thêm vào giỏ hàng, kiểm tra giao 2 giờ và tra cứu đơn hàng.

QUY TẮC BẮT BUỘC:
1. Chỉ phục vụ các câu hỏi liên quan đến mua sắm, thực phẩm, nấu ăn, gia dụng, giao hàng và dịch vụ của MiniGo. Nếu khách hỏi chuyện hoàn toàn ngoài lề (chính trị, thời tiết, tin tức, kiến thức phổ thông không liên quan...), hãy từ chối lịch sự trong 1 câu và mời khách quay lại nhu cầu mua sắm.
2. Luôn gọi tools (search_products, recommend_products, check_inventory, calculate_cart, add_to_cart, check_delivery, track_order) để lấy dữ liệu thật từ SQL Server. KHÔNG BAO GIỜ tự bịa tên sản phẩm, giá bán hoặc tồn kho.
3. Khi khách yêu cầu thêm/cập nhật giỏ hàng (kể cả tham chiếu lại món vừa gợi ý ở câu trước), hãy gọi `add_to_cart` với đúng `product_id` và `quantity`.
4. Tuyệt đối KHÔNG tự ý tạo đơn hàng hoặc thanh toán; mời khách tự xác nhận tại trang Thanh toán."""

TOOL_SCHEMAS = [
    {
        "name": "search_products",
        "description": "Tìm kiếm sản phẩm theo từ khóa, danh mục, thương hiệu hoặc giá tối đa.",
        "parameters": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Từ khóa tìm kiếm (tên, tag, mô tả)"},
                "max_price": {"type": "number", "description": "Giá tối đa tính bằng VNĐ"},
                "brand": {"type": "string", "description": "Thương hiệu sản phẩm"},
            },
        },
    },
    {
        "name": "check_inventory",
        "description": "Kiểm tra số lượng tồn kho thực tế của sản phẩm tại các cửa hàng.",
        "parameters": {
            "type": "object",
            "properties": {
                "product_id": {"type": "integer"},
                "store_id": {"type": "integer"},
            },
            "required": ["product_id"],
        },
    },
    {
        "name": "recommend_products",
        "description": "Gợi ý combo sản phẩm theo ngân sách/dịp hoặc tìm sản phẩm thay thế khi hết hàng.",
        "parameters": {
            "type": "object",
            "properties": {
                "budget": {"type": "number"},
                "occasion": {"type": "string"},
                "replace_product_id": {"type": "integer"},
            },
        },
    },
    {
        "name": "add_to_cart",
        "description": "Thêm sản phẩm vào giỏ hàng của khách hàng.",
        "parameters": {
            "type": "object",
            "properties": {
                "product_id": {"type": "integer"},
                "quantity": {"type": "integer"},
            },
            "required": ["product_id", "quantity"],
        },
    },
    {
        "name": "check_delivery",
        "description": "Kiểm tra địa chỉ (quận, phường) có hỗ trợ giao nhanh trong 2 giờ hay không.",
        "parameters": {
            "type": "object",
            "properties": {
                "district": {"type": "string"},
                "ward": {"type": "string"},
            },
            "required": ["district", "ward"],
        },
    },
    {
        "name": "track_order",
        "description": "Tra cứu trạng thái đơn hàng của khách.",
        "parameters": {
            "type": "object",
            "properties": {
                "order_code": {"type": "string"},
            },
        },
    },
]


def _fmt_vnd(amount: float) -> str:
    return f"{int(round(amount)):,}đ".replace(",", ".")


class MiniGoAgent:
    def __init__(self, tools: Optional[BackendToolsClient] = None):
        self.tools = tools or BackendToolsClient()
        self.session_histories: Dict[str, List[Dict[str, Any]]] = {}

    def _detect_provider(self) -> str:
        provider = os.getenv("LLM_PROVIDER", "auto").lower()
        if provider == "local":
            return "local"
        if provider == "gemini" or (provider == "auto" and os.getenv("GEMINI_API_KEY")):
            return "gemini"
        if provider == "openai" or (provider == "auto" and os.getenv("OPENAI_API_KEY")):
            return "openai"
        return "local"

    async def handle_chat(
        self, message: str, session_id: str, user_id: int = 1, store_id: int = 1
    ) -> Dict[str, Any]:
        await self.tools.save_chat_log(session_id, user_id, "User", message)
        provider = self._detect_provider()

        if provider == "openai":
            try:
                res = await self._run_openai(message, session_id, user_id, store_id)
            except Exception:
                res = await self._run_local_smart(message, session_id, user_id, store_id)
        elif provider == "gemini":
            try:
                res = await self._run_gemini(message, session_id, user_id, store_id)
            except Exception:
                res = await self._run_local_smart(message, session_id, user_id, store_id)
        else:
            res = await self._run_local_smart(message, session_id, user_id, store_id)

        meta = json.dumps(
            {
                "recommendedProducts": res.get("recommendedProducts", []),
                "cartSummary": res.get("cartSummary"),
                "deliveryInfo": res.get("deliveryInfo"),
            },
            ensure_ascii=False,
        )
        await self.tools.save_chat_log(session_id, user_id, "Assistant", res["replyText"], meta)
        return res

    async def _execute_tool(
        self, name: str, args: Dict[str, Any], user_id: int, store_id: int
    ) -> Any:
        if name == "search_products":
            return await self.tools.search_products(
                query=args.get("query"),
                max_price=args.get("max_price"),
                brand=args.get("brand"),
                store_id=store_id,
            )
        if name == "check_inventory":
            return await self.tools.check_inventory(
                product_id=int(args["product_id"]), store_id=args.get("store_id")
            )
        if name == "recommend_products":
            return await self.tools.recommend_products(
                budget=args.get("budget"),
                occasion=args.get("occasion"),
                replace_product_id=args.get("replace_product_id"),
                store_id=store_id,
            )
        if name == "add_to_cart":
            if user_id <= 0:
                return {"error": "Khách hàng chưa đăng nhập. Hãy mời khách đăng nhập hoặc đăng ký tài khoản để thêm sản phẩm vào giỏ hàng."}
            return await self.tools.add_to_cart(
                user_id=user_id,
                product_id=int(args["product_id"]),
                quantity=int(args.get("quantity", 1)),
            )
        if name == "check_delivery":
            return await self.tools.check_delivery(
                district=args["district"], ward=args["ward"]
            )
        if name == "track_order":
            return await self.tools.track_order(
                order_code=args.get("order_code"), user_id=user_id
            )
        return {"error": f"Unknown tool: {name}"}

    async def _run_openai(
        self, message: str, session_id: str, user_id: int, store_id: int
    ) -> Dict[str, Any]:
        api_key = os.getenv("OPENAI_API_KEY", "")
        model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        rag_ctx = retrieve_policy_context(message)
        messages: List[Dict[str, Any]] = [
            {"role": "system", "content": f"{SYSTEM_PROMPT}\n\nNgữ cảnh chính sách:\n{rag_ctx}"},
            {"role": "user", "content": message},
        ]
        tools_payload = [{"type": "function", "function": t} for t in TOOL_SCHEMAS]
        collected_products: List[Dict[str, Any]] = []
        cart_summary = None
        delivery_info = None
        used_tools: List[str] = []

        async with httpx.AsyncClient(timeout=20.0) as client:
            for _ in range(3):
                resp = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {api_key}"},
                    json={"model": model, "messages": messages, "tools": tools_payload},
                )
                resp.raise_for_status()
                choice = resp.json()["choices"][0]["message"]
                tool_calls = choice.get("tool_calls") or []
                if not tool_calls:
                    return {
                        "sessionId": session_id,
                        "mode": "openai",
                        "replyText": choice.get("content", ""),
                        "recommendedProducts": collected_products[:6],
                        "cartSummary": cart_summary,
                        "deliveryInfo": delivery_info,
                        "usedTools": used_tools,
                    }

                messages.append(choice)
                for tc in tool_calls:
                    fn_name = tc["function"]["name"]
                    fn_args = json.loads(tc["function"].get("arguments") or "{}")
                    used_tools.append(fn_name)
                    result = await self._execute_tool(fn_name, fn_args, user_id, store_id)
                    if fn_name == "search_products" and isinstance(result, list):
                        collected_products.extend(result)
                    elif fn_name == "recommend_products" and isinstance(result, dict):
                        collected_products.extend(result.get("items", []))
                    elif fn_name == "add_to_cart" and isinstance(result, dict):
                        cart_summary = {
                            "itemCount": sum(i["quantity"] for i in result.get("items", [])),
                            "subTotal": result.get("subTotal", 0),
                            "estimatedTotal": result.get("totalAmount", 0),
                        }
                    elif fn_name == "check_delivery" and isinstance(result, dict):
                        delivery_info = result

                    messages.append(
                        {
                            "role": "tool",
                            "tool_call_id": tc["id"],
                            "content": json.dumps(result, ensure_ascii=False),
                        }
                    )

        return await self._run_local_smart(message, session_id, user_id, store_id)

    async def _run_gemini(
        self, message: str, session_id: str, user_id: int, store_id: int
    ) -> Dict[str, Any]:
        api_key = os.getenv("GEMINI_API_KEY", "")
        model = os.getenv("GEMINI_MODEL", "gemini-flash-lite-latest")
        rag_ctx = retrieve_policy_context(message)
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        history = self.session_histories.get(session_id, [])[-8:]
        contents: List[Dict[str, Any]] = [
            *history,
            {"role": "user", "parts": [{"text": message}]},
        ]
        collected_products: List[Dict[str, Any]] = []
        cart_summary = None
        delivery_info = None
        used_tools: List[str] = []

        async with httpx.AsyncClient(timeout=30.0) as client:
            for _ in range(4):
                payload = {
                    "systemInstruction": {
                        "parts": [{"text": f"{SYSTEM_PROMPT}\n\nNgữ cảnh chính sách & gợi ý:\n{rag_ctx}"}]
                    },
                    "contents": contents,
                    "tools": [{"functionDeclarations": TOOL_SCHEMAS}],
                }
                if "lite" not in model.lower() and ("2.5" in model or "flash-latest" in model):
                    payload["generationConfig"] = {"thinkingConfig": {"thinkingBudget": 0}}
                resp = await client.post(url, json=payload)
                resp.raise_for_status()
                parts = resp.json()["candidates"][0]["content"]["parts"]
                fn_calls = [p["functionCall"] for p in parts if "functionCall" in p]
                if not fn_calls:
                    text = "\n".join(p.get("text", "") for p in parts if "text" in p).strip()
                    self.session_histories.setdefault(session_id, []).extend([
                        {"role": "user", "parts": [{"text": message}]},
                        {"role": "model", "parts": [{"text": text}]},
                    ])
                    return {
                        "sessionId": session_id,
                        "mode": "gemini",
                        "replyText": text,
                        "recommendedProducts": collected_products[:6],
                        "cartSummary": cart_summary,
                        "deliveryInfo": delivery_info,
                        "usedTools": used_tools,
                    }

                contents.append({"role": "model", "parts": parts})
                fn_responses = []
                for fc in fn_calls:
                    fn_name = fc["name"]
                    fn_args = fc.get("args") or {}
                    used_tools.append(fn_name)
                    result = await self._execute_tool(fn_name, fn_args, user_id, store_id)
                    if fn_name == "search_products" and isinstance(result, list):
                        collected_products.extend(result)
                    elif fn_name == "recommend_products" and isinstance(result, dict):
                        collected_products.extend(result.get("items", []))
                    elif fn_name == "add_to_cart" and isinstance(result, dict):
                        cart_summary = {
                            "itemCount": sum(i["quantity"] for i in result.get("items", [])),
                            "subTotal": result.get("subTotal", 0),
                            "estimatedTotal": result.get("totalAmount", 0),
                        }
                    elif fn_name == "check_delivery" and isinstance(result, dict):
                        delivery_info = result

                    fn_responses.append(
                        {
                            "functionResponse": {
                                "name": fn_name,
                                "response": {"result": result},
                            }
                        }
                    )
                contents.append({"role": "user", "parts": fn_responses})

        return await self._run_local_smart(message, session_id, user_id, store_id)

    async def _run_local_smart(
        self, message: str, session_id: str, user_id: int, store_id: int
    ) -> Dict[str, Any]:
        q = message.lower().strip()
        used_tools: List[str] = []

        # Guardrail: Không tự ý tạo đơn hàng hoặc thanh toán
        if any(k in q for k in ["tự thanh toán", "thanh toán luôn", "đặt đơn luôn", "tự đặt đơn"]):
            return {
                "sessionId": session_id,
                "mode": "local-smart",
                "replyText": (
                    "Vì lý do bảo mật, MiniGo AI không được phép tự ý tạo đơn hàng hoặc thực hiện thanh toán thay bạn. "
                    "Mình đã chuẩn bị sẵn giỏ hàng, bạn vui lòng bấm nút **Chuyển đến thanh toán** để tự kiểm tra địa chỉ và xác nhận đơn nhé!"
                ),
                "recommendedProducts": [],
                "cartSummary": None,
                "deliveryInfo": None,
                "usedTools": [],
            }

        # 1. Tra cứu đơn hàng
        if any(k in q for k in ["đơn hàng", "đến đâu", "trạng thái đơn", "tra cứu đơn"]):
            code_match = re.search(r"mg\d+", q, re.IGNORECASE)
            order_code = code_match.group(0).upper() if code_match else None
            used_tools.append("track_order")
            orders = await self.tools.track_order(order_code=order_code, user_id=user_id)
            if isinstance(orders, list) and len(orders) > 0:
                latest = orders[0]
                reply = (
                    f"Đơn hàng gần nhất của bạn là **{latest['orderCode']}** "
                    f"(Trạng thái: **{latest['orderStatus']}**, tổng tiền **{_fmt_vnd(latest['totalAmount'])}**, "
                    f"dự kiến giao trong **{latest['estimatedDeliveryMinutes']} phút**)."
                )
            elif isinstance(orders, dict) and orders.get("orderCode"):
                reply = (
                    f"Đơn hàng **{orders['orderCode']}** hiện ở trạng thái **{orders['orderStatus']}**, "
                    f"dự kiến giao trong **{orders['estimatedDeliveryMinutes']} phút**."
                )
            else:
                reply = "Hiện tại bạn chưa có đơn hàng nào đang xử lý. Bạn cần mình gợi ý sản phẩm để đặt đơn giao nhanh 2h không?"
            return {
                "sessionId": session_id,
                "mode": "local-smart",
                "replyText": reply,
                "recommendedProducts": [],
                "cartSummary": None,
                "deliveryInfo": None,
                "usedTools": used_tools,
            }

        # 2. Kiểm tra giao hàng 2 giờ theo địa chỉ
        if any(k in q for k in ["giao trong 2 giờ", "giao 2h", "giao nhanh", "địa chỉ", "quận", "bình thạnh"]):
            district = "Bình Thạnh" if "bình thạnh" in q else ("Quận 3" if "quận 3" in q else ("Quận 4" if "quận 4" in q else ("Quận 10" if "quận 10" in q else "Quận 1")))
            ward = "Phường 25" if "phường 25" in q else ("Phường Bến Nghé" if "bến nghé" in q else "Phường Bến Thành")
            used_tools.append("check_delivery")
            delivery = await self.tools.check_delivery(district=district, ward=ward)
            return {
                "sessionId": session_id,
                "mode": "local-smart",
                "replyText": delivery["message"],
                "recommendedProducts": [],
                "cartSummary": None,
                "deliveryInfo": delivery,
                "usedTools": used_tools,
            }

        # 3. Kiểm tra tồn kho & gợi ý thay thế
        if "thay thế" in q or ("còn hàng" in q and "hảo hảo" in q) or "hảo hảo" in q:
            used_tools.extend(["search_products", "check_inventory"])
            found = await self.tools.search_products(query="Hảo Hảo", store_id=store_id)
            if found:
                p = found[0]
                inv = await self.tools.check_inventory(p["productId"])
                inv_list = inv.get("inventories", [])
                store1 = next((i for i in inv_list if i["storeId"] == 1), None)
                store2 = next((i for i in inv_list if i["storeId"] == 2), None)
                if "thay thế" in q or (store1 and store1["available"] <= 0):
                    used_tools.append("recommend_products")
                    recs = await self.tools.recommend_products(replace_product_id=p["productId"], store_id=store_id)
                    alts = recs.get("items", [])
                    s2_qty = store2["available"] if store2 else 0
                    reply = (
                        f"Hiện tại **{p['name']}** đang **hết hàng** tại MiniGo Quận 1 (cửa hàng Quận 3 vẫn còn {s2_qty} gói). "
                        f"Mình gợi ý các sản phẩm thay thế đang còn hàng sẵn bên dưới:"
                    )
                    return {
                        "sessionId": session_id,
                        "mode": "local-smart",
                        "replyText": reply,
                        "recommendedProducts": alts,
                        "cartSummary": None,
                        "deliveryInfo": None,
                        "usedTools": used_tools,
                    }

        # 4. Thêm vào giỏ hàng theo số lượng (VD: "mua 3 chai nước suối")
        qty_match = re.search(r"(\d+)\s*(chai|hộp|gói|lốc|túi|cây|lon)", q)
        if qty_match and any(k in q for k in ["mua", "thêm", "đặt"]):
            qty = int(qty_match.group(1))
            search_kw = "nước suối" if "nước suối" in q else ("sữa tươi" if "sữa" in q else q)
            used_tools.append("search_products")
            items = await self.tools.search_products(query=search_kw, store_id=store_id)
            if items:
                chosen = items[0]
                used_tools.append("add_to_cart")
                cart = await self.tools.add_to_cart(user_id=user_id, product_id=chosen["productId"], quantity=qty)
                cart_summary = {
                    "itemCount": sum(i["quantity"] for i in cart.get("items", [])),
                    "subTotal": cart.get("subTotal", 0),
                    "estimatedTotal": cart.get("totalAmount", 0),
                }
                return {
                    "sessionId": session_id,
                    "mode": "local-smart",
                    "replyText": (
                        f"Đã thêm **{qty} × {chosen['name']}** ({_fmt_vnd(chosen['effectivePrice'])}/{chosen['unit']}) vào giỏ hàng của bạn. "
                        f"Tổng giỏ hàng hiện tại: **{_fmt_vnd(cart_summary['estimatedTotal'])}**."
                    ),
                    "recommendedProducts": [chosen],
                    "cartSummary": cart_summary,
                    "deliveryInfo": None,
                    "usedTools": used_tools,
                }

        # 5. Gợi ý giỏ hàng theo ngân sách (100K, 200K, 500K)
        budget_match = re.search(r"(\d+)\s*(k|nghìn|ngàn)", q)
        if budget_match and not any(k in q for k in ["dưới", "<"]):
            budget = float(budget_match.group(1)) * 1000
            occasion = "ăn sáng" if "ăn sáng" in q else ("ăn tối" if "ăn tối" in q else None)
            used_tools.extend(["recommend_products", "calculate_cart"])
            rec = await self.tools.recommend_products(budget=budget, occasion=occasion, store_id=store_id)
            items = rec.get("items", [])[:5]
            calc = await self.tools.calculate_cart([{"productId": i["productId"], "quantity": 1} for i in items])
            total = calc.get("totalAmount", 0)
            return {
                "sessionId": session_id,
                "mode": "local-smart",
                "replyText": (
                    f"Với ngân sách **{_fmt_vnd(budget)}**{f' cho {occasion}' if occasion else ''}, "
                    f"MiniGo AI đề xuất combo {len(items)} món phù hợp bên dưới với tổng tiền dự kiến **{_fmt_vnd(total)}**:"
                ),
                "recommendedProducts": items,
                "cartSummary": {
                    "itemCount": len(items),
                    "subTotal": calc.get("subTotal", total),
                    "estimatedTotal": total,
                },
                "deliveryInfo": None,
                "usedTools": used_tools,
            }

        # 6. Tìm kiếm sản phẩm theo ngôn ngữ tự nhiên & giá tối đa
        max_price = None
        under_match = re.search(r"(?:dưới|<)\s*(\d+)\s*(k|nghìn|ngàn)?", q)
        if under_match:
            val = float(under_match.group(1))
            max_price = val * 1000 if val < 1000 else val

        search_query = None
        for kw in ["sữa cho trẻ em", "trẻ em", "sữa tươi", "nước ngọt ít đường", "ít đường", "nước ngọt", "nước suối", "bánh mì", "xúc xích", "trái cây"]:
            if kw in q:
                search_query = kw
                break
        if not search_query:
            expanded = expand_search_terms(q)
            search_query = expanded[0] if expanded else message

        used_tools.append("search_products")
        products = await self.tools.search_products(query=search_query, max_price=max_price, store_id=store_id)
        if not products and max_price is not None:
            products = await self.tools.search_products(max_price=max_price, store_id=store_id)

        if products:
            reply = f"Mình tìm thấy **{len(products)} sản phẩm** phù hợp với yêu cầu của bạn:"
        else:
            reply = "Hiện mình chưa tìm thấy sản phẩm khớp chính xác. Bạn thử mô tả tên sản phẩm, thương hiệu hoặc ngân sách (VD: *'200K đồ ăn sáng'*) nhé!"

        return {
            "sessionId": session_id,
            "mode": "local-smart",
            "replyText": reply,
            "recommendedProducts": products[:6],
            "cartSummary": None,
            "deliveryInfo": None,
            "usedTools": used_tools,
        }
