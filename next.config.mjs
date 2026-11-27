/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/',
        headers: [
          {
            // RFC 8288 Link headers for agent discovery.
            key: 'Link',
            value: [
              '</index.md>; rel="alternate"; type="text/markdown"',
              '</sitemap.xml>; rel="sitemap"; type="application/xml"',
              '<https://github.com/sumitscript>; rel="me"',
              '<https://www.linkedin.com/in/sumitscript>; rel="me"',
            ].join(', '),
          },
        ],
      },
    ]
  },
}

export default nextConfig
