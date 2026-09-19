import React, { useEffect, useState } from 'react';

const PUBLIC_HOSTS = new Set([
  'magnavoltuae.com',
  'www.magnavoltuae.com',
]);

const APP_HOST = 'app.magnavoltuae.com';

const APP_PATHS = [
  '/login',
  '/admin',
  '/tech',
];

function isAppPath(pathname: string): boolean {
  return APP_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

function getRedirectUrl(): string | null {
  const { hostname, pathname, search, hash } = window.location;

  if (hostname === APP_HOST) {
    if (pathname === '/') {
      return `https://magnavoltuae.com/login${search}${hash}`;
    }

    if (!isAppPath(pathname)) {
      return `https://magnavoltuae.com${pathname}${search}${hash}`;
    }

    return null;
  }

  if (PUBLIC_HOSTS.has(hostname)) {
    if (isAppPath(pathname)) {
      return `https://${APP_HOST}${pathname}${search}${hash}`;
    }

    return null;
  }

  return null;
}

export function DomainGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const redirectUrl = getRedirectUrl();

    if (redirectUrl) {
      window.location.replace(redirectUrl);
      return;
    }

    setChecked(true);
  }, []);

  if (!checked) {
    return null;
  }

  return <>{children}</>;
}
