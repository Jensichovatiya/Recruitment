using Microsoft.Extensions.Caching.Memory;

namespace JobRequirement.API.Helper
{
    public static class DbConnectionFactory
    {
        private static IConfiguration _configuration = null!;
        private static IHttpContextAccessor _http = null!;
        private static IHttpClientFactory _clientFactory = null!;
        private static IMemoryCache _cache = null!;

        public static void Configure(
            IConfiguration configuration,
            IHttpContextAccessor http,
            IHttpClientFactory clientFactory,
            IMemoryCache cache)
        {
            _configuration = configuration;
            _http = http;
            _clientFactory = clientFactory;
            _cache = cache;
        }

        public static string ConnectionString
        {
            get
            {
                return _configuration.GetConnectionString("DefaultConnection")
                    ?? throw new InvalidOperationException("DefaultConnection string is not configured.");
            }
        }
    }
}
