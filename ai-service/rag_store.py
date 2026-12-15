"""RAG Retriever cung cấp tri thức chính sách MiniGo và ánh xạ ngữ nghĩa sản phẩm."""

from typing import List, Dict

POLICY_DOCUMENTS: List[Dict[str, str]] = [
    {
        "id": "policy-2h-delivery",
        "title": "Chính sách giao hàng nhanh trong 2 giờ",
        "content": (
            "MiniGo cam kết giao nhanh trong vòng 2 giờ (<= 120 phút) tại các khu vực hỗ trợ "
            "(Quận 1, Quận 3, Quận 4, Quận 10). Công thức ước tính: T_giao = T_chuẩn bị (30 phút) + T_di chuyển. "
            "Nếu tổng thời gian vượt quá 120 phút, hệ thống sẽ thông báo thời gian dự kiến thực tế."
        ),
    },
    {
        "id": "policy-shipping-fee",
        "title": "Phí giao hàng & Miễn phí vận chuyển",
        "content": (
            "Miễn phí giao hàng cho đơn từ 150.000đ trở lên. Đơn dưới 150.000đ phí giao hàng đồng giá 15.000đ. "
            "Áp dụng mã MINIGO2H giảm 15.000đ cho đơn từ 100.000đ, hoặc SANGKHOE10 giảm 10% cho đơn từ 150.000đ."
        ),
    },
    {
        "id": "policy-delayed-order",
        "title": "Hướng dẫn khi đơn hàng bị chậm",
        "content": (
            "Nếu đơn hàng quá thời gian dự kiến 2 giờ, khách hàng có thể kiểm tra trạng thái đơn trên mục Theo dõi đơn hàng "
            "hoặc liên hệ hotline MiniGo để được hỗ trợ mã giảm giá 15.000đ cho lần mua tiếp theo."
        ),
    },
    {
        "id": "policy-security",
        "title": "Quy tắc an toàn mua sắm AI",
        "content": (
            "Trợ lý AI chỉ hỗ trợ tư vấn, kiểm tra tồn kho và thêm vào giỏ hàng. "
            "Khách hàng cần tự xác nhận đặt hàng và thanh toán trực tiếp tại trang Thanh toán."
        ),
    },
    {
        "id": "policy-return",
        "title": "Chính sách đổi trả & Đảm bảo chất lượng",
        "content": (
            "MiniGo cam kết thực phẩm tươi sống, sữa, rau củ luôn mới trong ngày. "
            "Hỗ trợ đổi trả miễn phí trong 24h nếu sản phẩm hư hỏng, cận date hoặc giao sai món."
        ),
    },
    {
        "id": "guide-meal-ideas",
        "title": "Gợi ý thực đơn & Nhu cầu phổ biến",
        "content": (
            "Ăn sáng nhanh: bánh mì sandwich, xúc xích, trứng gà, sữa tươi, chuối, cà phê G7. "
            "Ăn tối nấu tại nhà: thịt ba rọi heo, rau cải ngọt, trứng gà, mì/phở ăn liền. "
            "Đồ uống ít đường/healthy: Coca-Cola Zero, Pepsi Không Calo, Trà xanh Không Độ ít đường, TH True Milk ít đường, nước suối."
        ),
    },
]

SEMANTIC_SYNONYMS: Dict[str, List[str]] = {
    "ít đường": ["ít đường", "không đường", "zero", "không calo"],
    "trẻ em": ["trẻ em", "kun", "cháo", "sữa chua"],
    "ăn sáng": ["ăn sáng", "bánh mì", "sandwich", "sữa tươi", "xúc xích", "trứng", "chuối", "cà phê"],
    "ăn tối": ["ăn tối", "thịt", "rau", "mì", "trứng"],
    "nước ngọt": ["nước ngọt", "coca", "pepsi", "trà xanh"],
    "nước suối": ["nước suối", "aquafina", "lavie"],
    "đồ ăn vặt": ["ăn vặt", "snack", "bánh quy", "oreo"],
}


def retrieve_policy_context(query: str, top_k: int = 2) -> str:
    q = query.lower()
    scored = []
    for doc in POLICY_DOCUMENTS:
        text = (doc["title"] + " " + doc["content"]).lower()
        score = sum(1 for word in q.split() if len(word) > 2 and word in text)
        if score > 0:
            scored.append((score, doc))
    scored.sort(key=lambda x: x[0], reverse=True)
    selected = [d for _, d in scored[:top_k]] or POLICY_DOCUMENTS[:1]
    return "\n".join([f"- {d['title']}: {d['content']}" for d in selected])


def expand_search_terms(query: str) -> List[str]:
    q = query.lower()
    terms: List[str] = []
    for key, synonyms in SEMANTIC_SYNONYMS.items():
        if key in q:
            terms.extend(synonyms)
    return list(dict.fromkeys(terms))
