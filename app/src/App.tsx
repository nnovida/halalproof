// Two surfaces: the registry console, and the public page behind a label's QR
// code. The console stays mounted once opened, so a look at the public page
// keeps the wallet session, the unlocked keys and the activity log.
import { useState } from 'react';
import { Console } from './Console';
import { VerifyPage } from './VerifyPage';
import { useRoute } from './lib/route';
import './app.css';

export function App() {
  const route = useRoute();
  const [consoleOpened, setConsoleOpened] = useState(route.kind === 'console');
  if (route.kind === 'console' && !consoleOpened) setConsoleOpened(true);

  return (
    <>
      {consoleOpened ? (
        <div hidden={route.kind !== 'console'}>
          <Console />
        </div>
      ) : null}
      {route.kind === 'verify' ? (
        <VerifyPage productId={route.productId} contract={route.contract} label={route.label} />
      ) : null}
    </>
  );
}
