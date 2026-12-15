using Microsoft.AspNetCore.SignalR;

namespace MiniGo.Api.Hubs;

public class OrderTrackingHub : Hub
{
    public async Task JoinOrderGroup(string orderCode)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, orderCode);
    }

    public async Task JoinUserGroup(int userId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"user_{userId}");
    }

    public async Task JoinRoleGroup(string role)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"role_{role}");
    }
}
