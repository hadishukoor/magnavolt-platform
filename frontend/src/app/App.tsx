import { RouterProvider } from 'react-router-dom';
import { Providers } from './providers';
import { router } from './router';
import { DomainGuard } from './DomainGuard';

export function App() {
  return (
    <Providers>
      <DomainGuard>
        <RouterProvider router={router} />
      </DomainGuard>
    </Providers>
  );
}

export default App;
