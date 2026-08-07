using Microsoft.Extensions.DependencyInjection;

namespace Magnavolt.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        // Future application layer services (mediator, validators, behaviors) will be registered here.
        return services;
    }
}
