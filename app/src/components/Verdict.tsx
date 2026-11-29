// What a scan of the product returns, set large. Used by the console and by
// the public verification page, so both say exactly the same thing.
import { type ReactNode, useId } from 'react';
import { AttestationStatus } from '@contract/simulator';
import { IconShieldCheck, IconShieldDash, IconShieldX } from '../icons';
import { VALIDITY_DAYS, daysLeft, fmtDate, type Tone } from '../lib/format';

export type Reading = {
  readonly registered: boolean;
  readonly status: AttestationStatus;
  /** checkCertification's answer: certified and unexpired right now. */
  readonly valid: boolean;
  readonly expiresAt: bigint;
};

type Copy = { readonly tone: Tone; readonly icon: ReactNode; readonly title: string; readonly body: string };

export function verdictCopy(r: Reading): Copy {
  if (!r.registered) {
    return {
      tone: 'bad',
      icon: <IconShieldX size={30} />,
      title: 'Not in the registry',
      body: 'No product with this id was ever registered. Treat the label as unverified.',
    };
  }
  if (r.valid) {
    return {
      tone: 'ok',
      icon: <IconShieldCheck size={30} />,
      title: 'Certified halal',
      body: 'The assigned auditor attested this product and the certificate is in force. The recipe behind it was never published.',
    };
  }
  if (r.status === AttestationStatus.REVOKED) {
    return {
      tone: 'bad',
      icon: <IconShieldX size={30} />,
      title: 'Certificate revoked',
      body: 'The certificate was withdrawn. Every scan has returned not valid since the moment it was revoked.',
    };
  }
  if (r.status === AttestationStatus.CERTIFIED) {
    return {
      tone: 'warn',
      icon: <IconShieldDash size={30} />,
      title: 'Certificate expired',
      body: 'The attestation has passed its expiry date. Scans return not valid until the auditor attests again.',
    };
  }
  return {
    tone: 'warn',
    icon: <IconShieldDash size={30} />,
    title: 'Not certified',
    body: 'The product is registered, but no auditor has attested it yet. Scans return not valid until one does.',
  };
}

export function Verdict({
  reading,
  auditor,
  kicker = 'What a scan of the label shows',
}: {
  readonly reading: Reading;
  readonly auditor?: ReactNode;
  readonly kicker?: string;
}) {
  // The console stays mounted behind the public page, so ids must be unique.
  const titleId = useId();
  const copy = verdictCopy(reading);
  const remaining = reading.valid ? daysLeft(reading.expiresAt) : 0;
  const lapsed = reading.status === AttestationStatus.CERTIFIED && reading.expiresAt > 0n;
  return (
    <section className={`verdict verdict--${copy.tone}`} aria-labelledby={titleId}>
      <div className="verdict__main">
        <span className="verdict__seal">{copy.icon}</span>
        <div>
          <p className="verdict__kicker">{kicker}</p>
          <h2 className="verdict__title" id={titleId}>
            {copy.title}
          </h2>
          <p className="verdict__body">{copy.body}</p>
        </div>
      </div>

      {reading.registered ? (
        <dl className="verdict__facts">
          {reading.valid ? (
            <>
              <div>
                <dt>Valid until</dt>
                <dd>{fmtDate(reading.expiresAt)}</dd>
              </div>
              <div>
                <dt>Time remaining</dt>
                <dd>
                  {`${remaining} ${remaining === 1 ? 'day' : 'days'}`}
                  <span
                    className="meter"
                    role="meter"
                    aria-label="Validity remaining"
                    aria-valuemin={0}
                    aria-valuemax={VALIDITY_DAYS}
                    aria-valuenow={Math.min(remaining, VALIDITY_DAYS)}
                  >
                    <span style={{ width: `${Math.min(100, (remaining / VALIDITY_DAYS) * 100)}%` }} />
                  </span>
                </dd>
              </div>
            </>
          ) : (
            <>
              <div>
                <dt>Scan result</dt>
                <dd>Not valid</dd>
              </div>
              <div>
                <dt>{lapsed ? 'Expired on' : 'Status'}</dt>
                <dd>
                  {lapsed
                    ? fmtDate(reading.expiresAt)
                    : reading.status === AttestationStatus.REVOKED
                      ? 'Revoked'
                      : 'Awaiting attestation'}
                </dd>
              </div>
            </>
          )}
          {auditor ? (
            <div>
              <dt>Assigned auditor</dt>
              <dd>{auditor}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}
    </section>
  );
}
