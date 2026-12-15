"""HTTP Client gọi 10 Function Calling APIs sang ASP.NET Core Web API."""

import os
from typing import Any, Dict, List, Optional
import httpx

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5055").rstrip("/")


class BackendToolsClient:
    def __init__(self, base_url: Optional[str] = None):
        self.base_url = (base_url or BACKEND_URL).rstrip("/")

    async def search_products(
        self,
        query: Optional[str] = None,
        category_slug: Optional[str] = None,
        max_price: Optional[float] = None,
        brand: Optional[str] = None,
        store_id: int = 1,
    ) -> List[Dict[str, Any]]:
        params: Dict[str, Any] = {"storeId": store_id}
        if query:
            params["query"] = query
        if category_slug:
            params["categorySlug"] = category_slug
        if max_price is not None:
            params["maxPrice"] = max_price
        if brand:
            params["brand"] = brand

        async with httpx.AsyncClient(timeout=10.0) as client:
            r = await client.get(f"{self.base_url}/api/ai-tools/search-products", params=params)
            r.raise_for_status()
            return r.json()

    async def get_product_detail(self, product_id: int, store_id: int = 1) -> Dict[str, Any]:
        async with httpx.AsyncClient(timeout=10.0) as client:
            r = await client.get(f"{self.base_url}/api/products/{product_id}", params={"storeId": store_id})
            r.raise_for_status()
            return r.json()

    async def check_inventory(self, product_id: int, store_id: Optional[int] = None) -> Dict[str, Any]:
        params: Dict[str, Any] = {}
        if store_id is not None:
            params["storeId"] = store_id
        async with httpx.AsyncClient(timeout=10.0) as client:
            r = await client.get(f"{self.base_url}/api/ai-tools/check-inventory/{product_id}", params=params)
            r.raise_for_status()
            return r.json()

    async def recommend_products(
        self,
        budget: Optional[float] = None,
        occasion: Optional[str] = None,
        replace_product_id: Optional[int] = None,
        store_id: int = 1,
    ) -> Dict[str, Any]:
        params: Dict[str, Any] = {"storeId": store_id}
        if budget is not None:
            params["budget"] = budget
        if occasion:
            params["occasion"] = occasion
        if replace_product_id is not None:
            params["replaceProductId"] = replace_product_id
        async with httpx.AsyncClient(timeout=10.0) as client:
            r = await client.get(f"{self.base_url}/api/ai-tools/recommend-products", params=params)
            r.raise_for_status()
            return r.json()

    async def calculate_cart(self, items: List[Dict[str, int]], promo_code: Optional[str] = None) -> Dict[str, Any]:
        payload = {"items": items, "promoCode": promo_code}
        async with httpx.AsyncClient(timeout=10.0) as client:
            r = await client.post(f"{self.base_url}/api/cart/calculate", json=payload)
            r.raise_for_status()
            return r.json()

    async def add_to_cart(self, user_id: int, product_id: int, quantity: int) -> Dict[str, Any]:
        payload = {"userId": user_id, "productId": product_id, "quantity": quantity}
        async with httpx.AsyncClient(timeout=10.0) as client:
            r = await client.post(f"{self.base_url}/api/cart/items", json=payload)
            r.raise_for_status()
            return r.json()

    async def update_cart(self, user_id: int, product_id: int, quantity: int) -> Dict[str, Any]:
        payload = {"userId": user_id, "productId": product_id, "quantity": quantity}
        async with httpx.AsyncClient(timeout=10.0) as client:
            r = await client.put(f"{self.base_url}/api/cart/items", json=payload)
            r.raise_for_status()
            return r.json()

    async def check_delivery(
        self, district: str, ward: str, items: Optional[List[Dict[str, int]]] = None
    ) -> Dict[str, Any]:
        payload = {"district": district, "ward": ward, "items": items}
        async with httpx.AsyncClient(timeout=10.0) as client:
            r = await client.post(f"{self.base_url}/api/ai-tools/check-delivery", json=payload)
            r.raise_for_status()
            return r.json()

    async def get_delivery_estimate(self, district: str, ward: str) -> Dict[str, Any]:
        return await self.check_delivery(district=district, ward=ward)

    async def track_order(self, order_code: Optional[str] = None, user_id: int = 1) -> Any:
        async with httpx.AsyncClient(timeout=10.0) as client:
            if order_code:
                r = await client.get(f"{self.base_url}/api/orders/track/{order_code}")
            else:
                r = await client.get(f"{self.base_url}/api/orders/user/{user_id}")
            if r.status_code == 404:
                return {"found": False, "message": "Không tìm thấy đơn hàng."}
            r.raise_for_status()
            return r.json()

    async def save_chat_log(
        self, session_id: str, user_id: Optional[int], sender: str, content: str, metadata_json: Optional[str] = None
    ) -> None:
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                await client.post(
                    f"{self.base_url}/api/ai-tools/chat-logs",
                    json={
                        "sessionId": session_id,
                        "userId": user_id,
                        "sender": sender,
                        "content": content,
                        "metadataJson": metadata_json,
                    },
                )
        except Exception:
            pass
