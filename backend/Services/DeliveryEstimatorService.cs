using Microsoft.EntityFrameworkCore;
using MiniGo.Api.Data;
using MiniGo.Api.DTOs;

namespace MiniGo.Api.Services;

public class DeliveryEstimatorService(MiniGoDbContext db)
{
    public async Task<DeliveryCheckResponse> CheckDeliveryAsync(string district, string ward, List<CartItemInput>? items = null)
    {
        var zones = await db.DeliveryZones
            .Include(z => z.Store)
            .Where(z => z.Store != null && z.Store.IsActive
                        && z.District.ToLower() == district.Trim().ToLower()
                        && z.Ward.ToLower() == ward.Trim().ToLower())
            .ToListAsync();

        if (zones.Count == 0)
        {
            return new DeliveryCheckResponse(
                IsSupportedZone: false,
                Is2HourDelivery: false,
                HasEnoughStock: false,
                StoreId: null,
                StoreName: null,
                EstimatedMinutes: 0,
                Message: $"Khu vực {ward}, {district} hiện chưa nằm trong phạm vi giao nhanh của MiniGo."
            );
        }

        // Ưu tiên cửa hàng có thời gian giao ngắn nhất và đủ tồn kho
        var orderedZones = zones
            .OrderBy(z => z.Store!.BasePrepMinutes + z.EstimatedTravelMinutes)
            .ToList();

        foreach (var zone in orderedZones)
        {
            var store = zone.Store!;
            var totalMinutes = store.BasePrepMinutes + zone.EstimatedTravelMinutes;
            var hasStock = await StoreHasEnoughStockAsync(store.StoreId, items);

            if (!hasStock) continue;

            var is2H = zone.IsSupported2H && totalMinutes <= 120;
            var msg = is2H
                ? $"Hỗ trợ giao nhanh trong 2 giờ từ {store.StoreName}. Dự kiến giao trong {totalMinutes} phút."
                : $"Khu vực hỗ trợ giao hàng nhưng thời gian dự kiến là {totalMinutes} phút (vượt quá cam kết 120 phút).";

            return new DeliveryCheckResponse(
                IsSupportedZone: true,
                Is2HourDelivery: is2H,
                HasEnoughStock: true,
                StoreId: store.StoreId,
                StoreName: store.StoreName,
                EstimatedMinutes: totalMinutes,
                Message: msg
            );
        }

        var fallback = orderedZones.First();
        var fallbackMinutes = fallback.Store!.BasePrepMinutes + fallback.EstimatedTravelMinutes;
        return new DeliveryCheckResponse(
            IsSupportedZone: true,
            Is2HourDelivery: false,
            HasEnoughStock: false,
            StoreId: fallback.StoreId,
            StoreName: fallback.Store.StoreName,
            EstimatedMinutes: fallbackMinutes,
            Message: "Cửa hàng gần khu vực bạn hiện không đủ số lượng tồn kho cho toàn bộ giỏ hàng."
        );
    }

    private async Task<bool> StoreHasEnoughStockAsync(int storeId, List<CartItemInput>? items)
    {
        if (items == null || items.Count == 0) return true;

        var productIds = items.Select(i => i.ProductId).Distinct().ToList();
        var inventories = await db.StoreInventories
            .Where(si => si.StoreId == storeId && productIds.Contains(si.ProductId))
            .ToDictionaryAsync(si => si.ProductId);

        foreach (var item in items)
        {
            if (!inventories.TryGetValue(item.ProductId, out var inv) || inv.Available < item.Quantity)
                return false;
        }
        return true;
    }
}
