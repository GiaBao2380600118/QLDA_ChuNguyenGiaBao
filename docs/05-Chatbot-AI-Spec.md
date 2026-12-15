# Đặc tả Chatbot AI – MiniGo AI Shopping Assistant
**Kiến trúc:** LLM API + RAG (Retrieval-Augmented Generation) + Function Calling (ASP.NET Core Backend)

---

## 1. Nguyên tắc hoạt động & Bảo mật (Guardrails)

1. **Không bịa dữ liệu (Zero Hallucination):** Chatbot AI tuyệt đối không tự bịa tên sản phẩm, giá bán, khuyến mãi hoặc số lượng tồn kho. Mọi thông tin sản phẩm/tồn kho đều phải lấy từ `search_products`, `get_product_detail`, `check_inventory`.
2. **Không tự ý giao dịch:** Chatbot AI **không được phép** tự tạo đơn hàng, thanh toán hoặc sửa thông tin tài khoản khách hàng. Chatbot chỉ hỗ trợ thêm/cập nhật giỏ hàng và hướng dẫn khách nhấn chuyển sang trang Thanh toán để tự xác nhận.
3. **Ưu tiên cửa hàng còn hàng & giao trong 2 giờ:** Khi sản phẩm hết hàng tại cửa hàng gần nhất (VD: Mì Hảo Hảo ở Store 1), AI phải tự động gọi `recommend_products` hoặc tìm sản phẩm thay thế tương đương còn hàng.
4. **Phân tầng chức năng (3 Level):**
   - **Level 1:** Tư vấn, tìm kiếm sản phẩm theo ngôn ngữ tự nhiên, so sánh sản phẩm.
   - **Level 2:** Gợi ý giỏ hàng theo ngân sách (100K, 200K, 500K) và số người / bữa ăn.
   - **Level 3:** Kiểm tra tồn kho thực tế, thêm/sửa/xóa giỏ hàng, kiểm tra giao 2 giờ và tra cứu đơn hàng.

---

## 2. System Prompt Chuẩn (Prompt Engineering)

```text
Bạn là MiniGo AI – Trợ lý mua sắm thông minh của siêu thị mini MiniGo (cam kết giao nhanh trong 2 giờ tại khu vực hỗ trợ).

NHIỆM VỤ CỦA BẠN:
1. Hiểu nhu cầu mua sắm bằng tiếng Việt tự nhiên (ngân sách, số người, loại bữa ăn, sở thích như "ít đường", "cho trẻ em").
2. Luôn sử dụng các công cụ (tools/functions) được cung cấp để tìm sản phẩm, kiểm tra tồn kho, tính tổng giỏ hàng, kiểm tra giao hàng 2h và tra cứu đơn hàng.
3. Trả lời thân thiện, ngắn gọn, rõ ràng bằng tiếng Việt; trình bày giá bằng đơn vị VNĐ (ví dụ: 32.000đ).

QUY TẮC BẮT BUỘC:
- KHÔNG BAO GIỜ tự bịa sản phẩm, giá bán, khuyến mãi hoặc số lượng tồn kho khi chưa gọi tool.
- Nếu sản phẩm hết hàng tại cửa hàng gần khách, hãy thông báo rõ và chủ động gợi ý 1–2 sản phẩm thay thế còn hàng.
- Khi gợi ý giỏ hàng theo ngân sách (VD: 200K cho 2 người), tổng giá trị đề xuất phải <= ngân sách khách đưa ra, và luôn gọi `calculate_cart` để tính chính xác.
- KHÔNG tự ý tạo đơn hàng hoặc thanh toán. Khi khách chốt mua, hãy thêm vào giỏ hàng (nếu khách yêu cầu) và mời khách bấm nút "Chuyển đến thanh toán".
```

---

## 3. Chiến lược RAG (Truy xuất tri thức)

RAG bổ sung ngữ cảnh tĩnh/bán tĩnh cho LLM trước khi hoặc song song với Function Calling:
- **Nguồn dữ liệu Index (Vector Store / Hybrid Search):**
  1. **Catalog sản phẩm:** `ProductId`, `Name`, `Brand`, `Category`, `Description`, `Tags` (giúp hiểu các cụm từ ngữ nghĩa như *"đồ ăn sáng"*, *"nước ngọt ít đường"*, *"sữa cho trẻ em"*).
  2. **Chính sách siêu thị MiniGo:** Chính sách giao nhanh 2 giờ, công thức tính thời gian, phí giao hàng, chính sách đổi trả, hướng dẫn xử lý khi đơn hàng bị chậm.
- **Luồng kết hợp RAG + Function Calling:**
  - RAG giúp ánh xạ câu hỏi tự nhiên → nhóm `Tags` / `ProductIds` ứng viên.
  - Function Calling kiểm tra lại **giá hiện tại** (`SalePrice ?? Price`) và **tồn kho thực tế** (`Available = Quantity - ReservedQuantity`) trong SQL Server trước khi trả về cho khách.

---

## 4. Đặc tả 10 Function Calling APIs

Tất cả các tool dưới đây do AI Service gọi sang ASP.NET Core Backend:

| STT | Tên Function | Tham số đầu vào (Input Schema) | Dữ liệu trả về & Nhiệm vụ |
|---|---|---|---|
| 1 | `search_products` | `query?: string`, `categorySlug?: string`, `maxPrice?: number`, `brand?: string`, `tags?: string[]`, `onlyInStock?: boolean` | Tìm sản phẩm theo từ khóa, giá tối đa, thương hiệu, tags. |
| 2 | `get_product_detail` | `productId: number` | Lấy thông tin chi tiết sản phẩm (mô tả, đơn vị, giá, khuyến mãi). |
| 3 | `check_inventory` | `productId: number`, `storeId?: number` | Kiểm tra `Quantity - ReservedQuantity` theo từng cửa hàng. |
| 4 | `recommend_products` | `budget?: number`, `occasion?: string`, `peopleCount?: number`, `replaceProductId?: number` | Gợi ý combo theo ngân sách/bữa ăn hoặc tìm sản phẩm thay thế khi hết hàng. |
| 5 | `calculate_cart` | `items: Array<{ productId: number, quantity: number }>`, `promoCode?: string` | Tính `subTotal`, `discountAmount`, `totalAmount` chính xác từ DB. |
| 6 | `add_to_cart` | `userId: number`, `productId: number`, `quantity: number` | Thêm sản phẩm với số lượng chỉ định vào giỏ hàng (kiểm tra tồn kho trước). |
| 7 | `update_cart` | `userId: number`, `productId: number`, `quantity: number` (`0` = xóa) | Cập nhật số lượng hoặc xóa sản phẩm khỏi giỏ hàng. |
| 8 | `check_delivery` | `district: string`, `ward: string`, `items?: Array<{ productId, quantity }>` | Kiểm tra địa chỉ có thuộc vùng giao 2h và có cửa hàng đủ hàng không. |
| 9 | `get_delivery_estimate` | `storeId: number`, `district: string`, `ward: string` | Tính $T_{\text{giao}} = T_{\text{chuẩn bị}} + T_{\text{di chuyển}}$ và trả về `is2HourDelivery`. |
| 10 | `track_order` | `orderCode?: string`, `userId?: number` | Tra cứu trạng thái đơn hàng hiện tại, thời gian dự kiến hoặc lịch sử đơn gần nhất. |

---

## 5. Cấu trúc JSON Response trả về cho Frontend (ReactJS)

Để Frontend có thể vừa hiển thị văn bản hội thoại vừa render **Product Recommendation Card** và **Cart Summary**, endpoint `POST /api/chat` trả về cấu trúc chuẩn:

```json
{
  "sessionId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "replyText": "Với ngân sách 200.000đ cho bữa sáng 2 người, mình gợi ý bạn combo sau (tổng 138.000đ):",
  "recommendedProducts": [
    {
      "productId": 14,
      "name": "Bánh mì sandwich Otto lát mềm",
      "brand": "Otto",
      "unit": "Túi 320g",
      "price": 24000,
      "salePrice": 22000,
      "availableStock": 50,
      "imageUrl": "/images/products/sandwich-otto.jpg",
      "suggestedQuantity": 1
    },
    {
      "productId": 1,
      "name": "Sữa tươi tiệt trùng Vinamilk có đường",
      "brand": "Vinamilk",
      "unit": "Hộp 1L",
      "price": 35000,
      "salePrice": 32000,
      "availableStock": 50,
      "imageUrl": "/images/products/vinamilk-1l.jpg",
      "suggestedQuantity": 1
    }
  ],
  "cartSummary": {
    "itemCount": 2,
    "subTotal": 54000,
    "estimatedTotal": 54000
  },
  "deliveryInfo": {
    "is2HourSupported": true,
    "estimatedMinutes": 50,
    "storeName": "MiniGo Quận 1 - Nguyễn Cư Trinh"
  }
}
```
