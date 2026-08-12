import { Links, Meta, Outlet, Scripts, ScrollRestoration } from '@remix-run/react';
import type { LinksFunction, MetaFunction } from '@remix-run/node';

import './tailwind.css';
import Header from './sections/Header';

export const meta: MetaFunction = () => {
  return [{ title: 'Roofbros Smart Quotes' }];
};

export const links: LinksFunction = () => [
  {
    rel: 'icon',
    href: '/favicon-100x100.png',
    type: 'image/png',
  },
  {
    rel: 'preload',
    as: 'image',
    href: 'https://a-us.storyblok.com/f/1018982/8662x4873/86ea0fc015/nearmap-au-product-vertical.jpg',
    fetchPriority: 'high',
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="overflow-x-hidden">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>RoofBros Smart Quotes</title>
        <Meta />
        <Links />
        {/* GA4 */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-4644343434" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', 'G-YPBDRF5VBJ');
      `,
          }}
        />
      </head>
      <body className="overflow-x-hidden max-w-full w-full">
        <Header />
        <div className="absolute top-0">
          {/*<ProgressTracker steps={steps} position="left" offset="120px" onStepClick={handleStepNavigation} />*/}
        </div>
        <div className="overflow-x-hidden max-w-full w-full">{children}</div>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}
