// Two surfaces: the registry console, and the public page behind a label's QR
// code. The console stays mounted once opened, so a look at the public page
// keeps the wallet session, the unlocked keys and the activity log.
import { useState } from 'react';
import { Console } from './Console';
import { VerifyPage } from './VerifyPage';
import { type Section, useRoute } from './lib/route';
import './dashboard.css';

export function App() {
  const route = useRoute();
  const [consoleOpened, setConsoleOpened] = useState(route.kind === 'console');
  if (route.kind === 'console' && !consoleOpened) setConsoleOpened(true);
  // The section the console last showed, kept while the public page is open.
  const [section, setSection] = useState<Section>(route.kind === 'console' ? route.section : 'overview');
  if (route.kind === 'console' && route.section !== section) setSection(route.section);

  return (
    <>
      {consoleOpened ? (
        <div hidden={route.kind !== 'console'}>
          <Console section={section} />
        </div>
      ) : null}
      {route.kind === 'verify' ? (
        <VerifyPage productId={route.productId} contract={route.contract} label={route.label} />
      ) : null}
    </>
  );
}
