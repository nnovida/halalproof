# HalalProof

Prove a halal claim without handing over the recipe.

HalalProof is a halal certification registry on [Midnight](https://midnight.network). The manufacturer keeps its
recipe, supplier list and quantities on its own device. The ledger holds a Merkle root, a salted commitment, the role
keys, and the yes/no answers someone explicitly asked for. An auditor certifies a product by proving, in zero
knowledge, that it holds the opening of the commitment to the manifest it reviewed. A buyer scans the QR code on the
label and sees whether the certificate is in force, and until when. An importer can ask about one supplier and gets
approved or rejected, bound to the flag the manufacturer committed before the certificate was issued.

Built for the Midnight Buildathon, Wave 3. Apache-2.0.

- **Live app:** [halalproof-production.up.railway.app](https://halalproof-production.up.railway.app)
- **Demo video (2:57):** [youtu.be/YbS9u2S3TIc](https://youtu.be/YbS9u2S3TIc), one real run on Midnight Preview
- **Pitch deck:** [docs/halalproof-deck.pdf](docs/halalproof-deck.pdf)

## Try it in three minutes

```sh
nvm use            # Node 22 (see .nvmrc)
npm ci
npm run dev        # http://localhost:5173
```

The app starts in **Simulator** mode: the compiled contract runs unmodified in the Midnight simulator in your tab, with
three sample products. No wallet is needed.

1. **Bakso Sapi Premium** is certified. Under _Supplier checks_, press **Run check** on a supplier. The manufacturer's
   device proves the answer against the committed manifest, and you read it back under your own challenge nonce.
2. Under _Label code_, press **Open the public page**. That is what a buyer's phone opens after scanning the label: one
   verdict, read from the ledger, with no wallet and no account.
3. Back in the console, **Revoke certificate** as the auditor. The public page now says _Certificate revoked_, and
   supplier checks are refused by the contract itself, not by the UI.
4. **Kopi Susu Gula Aren** has never been attested. Press **Attest as auditor**. Each call lands in the activity log on
   the right.
5. Press **Register product** at the top of the page. Enter a name, a maker, the suppliers with the manufacturer's
   approval flag for each, and optionally recipe lines. Then commit the flags, attest, and run a supplier check on it.

**Preview testnet** (top-right switch) runs the same screens against your own deployment on Midnight Preview, through
the [1AM wallet](https://chromewebstore.google.com/detail/1am/bphnkdkcnfhompoegfpgnkidcjfbojjp). See
[On the Preview testnet](#on-the-preview-testnet).

## Deployed on Midnight Preview

| Contract           | `2b0d6d1ace624088650e6b700800c9a5bcae5e5105aa918fda8eec53cccbcb99` |
| ------------------ | ------------------------------------------------------------------ |
| Registry authority | `0a660ee39cc6d7d096364dff4e9af096a26f3c620f9473c16e3c8c6689e4bc76` |
| Deployed           | 29 Nov 2026 through 1AM, with the three sample products registered |

Everything on it so far, all sent from one 1AM wallet on 29 Nov 2026. Bakso Sapi Premium was attested before any
supplier flag was committed, so its flags stay uncommitted for good. Kopi Susu Gula Aren went the whole way: flags
committed, attested, then four supplier checks answered (two approved, two not), proved on a local proof server.

| Block  | Call                  | Transaction                                                                                                                             |
| ------ | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 320965 | `deploy`              | [`99096131fea5…`](https://preview.midnightexplorer.com/transactions/0x99096131fea5123bf800f5952562c31d7eb79770a21b47ece3d014a84219879f) |
| 320972 | `registerProduct`     | [`f48d53830fad…`](https://preview.midnightexplorer.com/transactions/0xf48d53830fad0737f0c9e1a99955b491e41faf140e44904e34de0753b8987bc7) |
| 320979 | `registerProduct`     | [`0273ca79a647…`](https://preview.midnightexplorer.com/transactions/0x0273ca79a6472b0393c0523593894696049240d01303d114e3e767dc88f5db04) |
| 320985 | `registerProduct`     | [`7a4917417347…`](https://preview.midnightexplorer.com/transactions/0x7a49174173473aee350d765c768b62ff1ec98f0d5fcd514d9603be8baaff4c7e) |
| 321010 | `attest`              | [`d47ecd53dc6d…`](https://preview.midnightexplorer.com/transactions/0xd47ecd53dc6d33b728f392ebba727416eea20e97abd167ad40cc21c95082b064) |
| 321030 | `commitSupplier`      | [`0b720feb9bb2…`](https://preview.midnightexplorer.com/transactions/0x0b720feb9bb2ffab4d54e242e5201fcf90db1ae30b2cdebd245bda9cb146358d) |
| 321044 | `commitSupplier`      | [`61151782b68f…`](https://preview.midnightexplorer.com/transactions/0x61151782b68f663f988e9bc1d4f3736821b08459a4d47bebd2cedcf253cd3db8) |
| 321059 | `commitSupplier`      | [`6959f5b8cacf…`](https://preview.midnightexplorer.com/transactions/0x6959f5b8cacfc8dd45346a9316c04291523664101ab6b0e84fb7f9e7a3cfe168) |
| 321071 | `attest`              | [`6e82ebd8c34c…`](https://preview.midnightexplorer.com/transactions/0x6e82ebd8c34c7f190b5053c207c08c707774ed1eb19c1e316fda1598c60242f6) |
| 321207 | `answerSupplierQuery` | [`49aba070a2d3…`](https://preview.midnightexplorer.com/transactions/0x49aba070a2d379ca892c043884c6e27b005ff92fd09f2cde436d139840dd462d) |
| 321222 | `answerSupplierQuery` | [`c1735f89c038…`](https://preview.midnightexplorer.com/transactions/0xc1735f89c038f26d595f0f4d823bcaa82c56b686df3397fe68ffd8b4f05ec1b8) |
| 321232 | `answerSupplierQuery` | [`5fa791aeddd1…`](https://preview.midnightexplorer.com/transactions/0x5fa791aeddd1eac9f43767b21c5617c919842656d030bcc20dc0937cabff1e78) |
| 321245 | `answerSupplierQuery` | [`414de4b1ff1e…`](https://preview.midnightexplorer.com/transactions/0x414de4b1ff1e3e8b889d5eec3618143c4f3ef15d17ad1c455b64ab2945d081c4) |

Anyone can read it without a wallet. Run the app (`npm run dev`) and open the public page for a product, for example
Kopi Susu Gula Aren:

```
http://localhost:5173/#/verify/70726f647563742d310000000000000000000000000000000000000000000000?contract=2b0d6d1ace624088650e6b700800c9a5bcae5e5105aa918fda8eec53cccbcb99
```

### The demo video's deployment

The demo video is one run on a second deployment, made on 30 Nov 2026 from the same 1AM wallet.
The hosted public page at [halalproof-production.up.railway.app](https://halalproof-production.up.railway.app) trusts
the registry keys of both deployments.

| Contract           | `374daa43acac44f53101cb008b99f6b5aa15f37371fab1fbba6afe9747a71aac` |
| ------------------ | ------------------------------------------------------------------ |
| Registry authority | `b18898862783da3b728195a6b7581da0377ca29e66b0d59980ecaae81aa110ee` |
| Deployed           | 30 Nov 2026 through 1AM, with the three sample products registered |

In the video, Rendang Daging Sapi goes the whole way: registered with two suppliers, both flags committed, attested,
one supplier check answered approved and one rejected, then revoked. After the revocation the public page reads
_Certificate revoked_.

| Block  | Call                  | Transaction                                                                                                                             |
| ------ | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 332848 | `deploy`              | [`c3f65b220b59…`](https://preview.midnightexplorer.com/transactions/0xc3f65b220b596228bfce02b82bc026e1372814d196223c8b36ddf6c98306eeb2) |
| 332882 | `registerProduct`     | [`0bca3ded8e51…`](https://preview.midnightexplorer.com/transactions/0x0bca3ded8e517db208109f5e4c39340fec20aa6e6ab766eeddfe34cb85bdfba0) |
| 332890 | `registerProduct`     | [`b46114b83d60…`](https://preview.midnightexplorer.com/transactions/0xb46114b83d60cf05a13bb073ea5475df57152f3b358a969166e4f73872981932) |
| 332899 | `registerProduct`     | [`229895bef787…`](https://preview.midnightexplorer.com/transactions/0x229895bef787485e2c370d122d096f72422303c9ce968c86b11a0a06637deb7c) |
| 333169 | `registerProduct`     | [`70cab65dd2b1…`](https://preview.midnightexplorer.com/transactions/0x70cab65dd2b13be517d0872f11f18fd80ee6f6c370a67d863da1fed5148ff586) |
| 333183 | `commitSupplier`      | [`8b196e56333f…`](https://preview.midnightexplorer.com/transactions/0x8b196e56333fc3d1b164c4044ac8fb8fa7bad710bb4d5e71ef93697a0265248a) |
| 333196 | `commitSupplier`      | [`de5a7f02a3d3…`](https://preview.midnightexplorer.com/transactions/0xde5a7f02a3d3b5f683e3a30786d22945b588cc783c1a17622ff2e0fc1a3b72ac) |
| 333212 | `attest`              | [`2a74c818f6ee…`](https://preview.midnightexplorer.com/transactions/0x2a74c818f6ee2f9721fae3f15bd79175b2e7bf2c38937e970745e52199c04323) |
| 333226 | `answerSupplierQuery` | [`1c6eb0a6449a…`](https://preview.midnightexplorer.com/transactions/0x1c6eb0a6449a9613c772ff45de87fe5ecc75ab55693fed8bee5de62d20f2d5a7) |
| 333236 | `answerSupplierQuery` | [`b0fec15db05a…`](https://preview.midnightexplorer.com/transactions/0xb0fec15db05a199719ccfccb683e32328b4fd321c07b2ad3aacff10f0a45607c) |
| 333246 | `revoke`              | [`eaabadff78a9…`](https://preview.midnightexplorer.com/transactions/0xeaabadff78a98c33c42aa10d66a0204bec36ea987cda16dd0b54956049fb0660) |

## Why privacy is load-bearing here

A halal certificate is only worth something if the certifier saw the ingredients and their sources. The ingredients
and sources are the manufacturer's trade secret. Today that tension is managed with NDAs and a PDF certificate that
nobody downstream can check, and that keeps circulating after it is withdrawn.

| Question                             | What the ledger publishes                      | What stays private                              |
| ------------------------------------ | ---------------------------------------------- | ----------------------------------------------- |
| Is this product certified right now? | status and expiry                              | recipe, suppliers, quantities                   |
| Is supplier S approved for it?       | one boolean, under the asker's nonce           | which suppliers they are, and the others' flags |
| Did the auditor see this manifest?   | nothing beyond the commitment already on chain | the document digest and its salt                |
| Has the certificate been pulled?     | the status, at once, to every scanner          | the reason, and what was in it                  |

The contract never writes a manifest entry, a supplier id, a quantity or a digest to the ledger. The tests check the
public state after each step.

## Who pays, and why now

- **Certification bodies** pay per certified SKU for a registry that verifies itself. A revocation reaches every label
  at once, and there is no PDF to forge.
- **Manufacturers and exporters** get a certificate that importers and marketplaces can check without receiving the
  recipe.
- **Importers, retailers and marketplaces** check a supplier or a certificate in a single call, instead of chasing
  documents.

Indonesia's halal product assurance law (UU 33/2014) makes certification mandatory for food and beverages. In October
2026 the government extended the deadline for several categories, food and beverages included, to October 2028
([Jakarta Post](https://www.thejakartapost.com/business/2026/10/19/government-extends-some-halal-certification-deadlines-to-2028),
[ChemLinked](https://food.chemlinked.com/news/food-news/09-press-release-indonesia-extends-mandatory-halal-certification-deadline-to-2028)).
That leaves a two-year window in which a very large number of small producers and importers must certify. Each of them
then has to show the certificate to buyers who should not see the recipe.

## How it works

```
manufacturer device                         Midnight ledger (public)
┌─────────────────────────┐   root,         ┌────────────────────────────────────┐
│ manifest: line items,   │   commitment    │ products[id] = {                   │
│ suppliers + flags,      │ ──────────────► │   manifestRoot, manifestCommitment,│
│ quantities              │  (registered by │   auditor, manufacturer,           │
│ manifest salt           │   the registry) │   status, expiresAt }              │
│ manufacturer secret key │                 │ supplierCommitments[slot]          │
└─────────────────────────┘                 │ publishedAnswers[key]              │
     │ witnesses, never sent                │ registered / attested / revoked    │
     ▼                                      └────────────────────────────────────┘
  ZK proof ─────────────────────────────────►   ▲                ▲
                                                │                │ checkCertification
auditor device ── attest (proves the opening) ──┘                │ (read-only, no tx)
                                                        buyer scanning the label
```

1. **Register.** The registry authority (the certification body) records the product: the manifest's Merkle root, a
   salted commitment to the document the auditor will review, the auditor's key and the manufacturer's key.
2. **Commit suppliers.** Before the product is certified, the manufacturer commits each supplier's approval flag,
   once per manifest version. The slot is a hash of the product, the manifest root, the supplier and a salt the circuit
   derives from the manufacturer's secret key. That gives the manufacturer exactly one slot per supplier, and the ledger
   does not reveal which suppliers they are. The value is a commitment with a per-slot blinding factor, so two
   suppliers with the same flag do not share a value. Once the product is certified, its flags are frozen until the
   manifest rotates.
3. **Attest.** The auditor proves it holds the digest and salt behind the published commitment, and sets an expiry
   that the circuit checks against block time.
4. **Verify.** Anyone runs `checkCertification`, which needs no secret and sends no transaction. For a supplier, the
   verifier picks a random nonce. The manufacturer proves the supplier's leaf is in the manifest tree and that its flag
   matches the commitment, then publishes one boolean under a key that only that nonce opens. Each challenge is
   answered once.

## Contract

`contracts/src/halalproof.compact` (Compact language 0.28, compiler 0.36.1). It has 8 circuits.

| Circuit                                                                                     | Who                    | Effect                                                       |
| ------------------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------ |
| `registerProduct(productId, manifestRoot, manifestCommitment, auditorKey, manufacturerKey)` | registry authority     | adds a product, status `NONE`                                |
| `updateManifest(productId, newRoot, newCommitment)`                                         | registry authority     | rotates the recipe, voids the attestation, opens fresh slots |
| `commitSupplier(productId, supplierId, approved)`                                           | manufacturer, pre-cert | commits one flag per supplier per manifest                   |
| `attest(productId, expiresAt)`                                                              | assigned auditor       | `CERTIFIED` until `expiresAt`                                |
| `revoke(productId)`                                                                         | auditor or registry    | `REVOKED`, final                                             |
| `checkCertification(productId) → [Boolean, Uint<64>]`                                       | anyone                 | valid now, and the expiry; an unknown id reads as not valid  |
| `answerSupplierQuery(productId, nonce, supplierId)`                                         | manufacturer           | publishes one boolean for that challenge                     |
| `verifyAnswer(productId, nonce, supplierId) → Boolean`                                      | anyone with the nonce  | reads the answer back                                        |

Pure helpers that every client shares: `deriveKey`, `manifestLeaf`, `supplierLeaf`, `nodeHash`, `manifestCommitment`,
`answerKey`, `supplierSaltOf`, `supplierKey` and `supplierBlinding`. The ledger has `authority`, `products`, `supplierCommitments`,
`publishedAnswers` and three counters.

### Security model

What the circuits enforce:

- Every state change is authorised by a role key: `deriveKey(secret)` must match the key on record.
- The supplier salt is derived in-circuit from the manufacturer's key, never taken as an input. The manufacturer
  therefore cannot commit both flags for a supplier under two salts and answer with whichever suits it.
- Flags can only be committed while the product is uncertified. Answers need a certificate in force, so every flag is
  fixed before any challenge can be answered.
- An attestation requires the opening of the registered commitment, and an expiry in the future.
- A revocation is final. Nothing can attest, rotate or commit for that product afterwards.
- A supplier answer needs the certificate to be in force. It also needs the supplier's leaf to be under the certified
  root, the flag to match the committed one, and a challenge that has not been answered before.

The trust assumptions, stated plainly:

- **The registry binds the root to the document.** The auditor proves it knows the opening of the commitment. The link
  between that document and the Merkle root is vouched for by the registry at registration, not proved in-circuit.
- **Flags are as honest as the manufacturer.** A commitment prevents the manufacturer from changing an answer after
  being asked. It does not make the original flag true. The auditor's review off-chain is what does that.
- **Liveness.** A manufacturer can refuse to answer a challenge. The verifier then sees no answer, not a false one.
- **Linkability.** Role keys are public, so calls by the same auditor are linkable to each other. A repeated question
  about one supplier touches the same salted slot. Counting a product's commit transactions reveals how many
  suppliers it committed, though not which.
- **Registry identity.** Anyone can deploy a registry and attest whatever ids they like. The public page shows the
  issuing registry's key. A production build pins the certification bodies it recognises
  (`VITE_TRUSTED_ISSUERS="<authority key>=<name>;…"`), and labels from any other registry read as _Unrecognised
  registry_.
- **Past answers.** `verifyAnswer` reads a published answer back after the certificate expires or is revoked. It
  records what was answered at the time, not a current approval.
- **Clock.** The public page evaluates expiry with the reader's device clock against the indexed state. Transactions
  are checked against block time.
- **Leaves of the sample products are not salted.** Recovering their manifest from the root means guessing every
  entry. Products registered from the console close this: each recipe entry is hashed with a random blinding value,
  and the blinding value is a leaf of its own, so the root cannot be rebuilt from guessed supplier names.
- **Label names.** A label's name is bound to the product id by hash, which stops a copied code from renaming a
  certified product. It does not stop a code being copied as is onto another package, which is true of any printed
  code. The page shows what the code points to, and the buyer compares it with the package.

## The app

`app/` is React 19 and Vite. Every status, counter and answer on screen comes out of the compiled circuits.

- **Registry console** (`#/`). Holds the certification body's, auditor's and manufacturer's actions for each product,
  plus a label QR code and an activity log per backend. On Preview, each log entry links to Midnight Explorer.
- **Public verification page** (`#/verify/<productId>?contract=<address>`). This is what the label's QR code opens. It
  is mobile-first and needs no wallet. It runs `checkCertification` locally against the contract state the Preview
  indexer returns. It names the issuing registry, and handles unknown, expired and revoked products, missing or
  unrecognised registries, and broken links. A link without a contract reads the in-tab simulator, and the page labels
  that result as a demo, not a certificate.
- **Register a product.** The registry authority adds products after setup, with no new contract. The form takes the
  name, maker, suppliers with their approval flags, and recipe lines. The manifest stays with the manufacturer: in the
  tab's memory in the simulator, and on Preview in the manufacturer's private state, encrypted with the role keys and
  saved before the transaction is sent. The ledger gets only the Merkle root and the salted commitment. An added
  product's id is the SHA-256 of its name and maker, so its label link carries the name and the public page shows it
  only if it hashes to that id. A copied code given another name reads _Unlisted product_, under a warning.

### On the Preview testnet

1. The app finds 1AM in `window.midnight` by its rdns `com.midnight.1am`, and connects on `preview`.
2. You choose a passphrase. The three role keys and the manifest salt are drawn at random. They are kept as Midnight
   private states, encrypted with that passphrase in the browser's IndexedDB. 1AM never sees them. You can choose to
   keep the passphrase for the tab's session (sessionStorage, which a browser's session restore may bring back). It is
   never written to localStorage, and disconnecting clears it.
3. Setup deploys your own copy of the contract and registers the sample products. You approve each transaction in 1AM.
4. Attest, revoke, commit and answer are real transactions: they are proved, 1AM pays in DUST and submits them, and the
   screen shows each phase. Scans and answer read-backs send no transaction; `contracts/src/reader.ts` runs those
   circuits on the indexer's copy of the state.

Fees are paid in DUST. Get tNIGHT from the [Preview faucet](https://faucet.preview.midnight.network/) and designate it
for DUST in 1AM. Proofs use the artifacts served from `/zk/halalproof/`. The build copies them there from
`contracts/src/managed/halalproof`. They total about 248 MB, 172 MB of which is the `answerSupplierQuery` prover key.

**Where proofs are made.** The **Proofs** card in the console's right-hand column chooses. By default 1AM proves on
its own server. That server caps the payload, which carries the circuit's proving key: on 29 Nov 2026 it refused
`answerSupplierQuery` (172 MB key) with "Decompressed payload exceeds size limit", while `commitSupplier` (43 MB) and
the 11 MB circuits went through. It also sees every witness it proves over, the role keys and supplier flags included.
To answer supplier checks, and to keep witnesses on your machine, run a proof server and enter its URL in the card:

```bash
docker run -p 6300:6300 midnightntwrk/proof-server:9.0.2   # 9.x matches ledger v9; the card refuses 8.x
```

1AM then only balances, signs and submits; its own fee proof carries none of this app's witnesses. On that server
(Ryzen 9 5950X) each of the first four supplier answers on Preview took 7.7 to 8.0 s to prove, and 22 to 35 s from the
start of proving to its block.

### Production hygiene

- Fonts are bundled with the app, and wallet icons are only shown inline. Opening a label contacts only the host and,
  for a Preview registry, the Midnight indexer the answer comes from.
- `app/public/_headers` sets the security headers for static hosts that read it (Cloudflare Pages, Netlify). It forbids
  framing, uses `nosniff`, sends no referrer and restricts permissions. Hashed assets are cached as immutable.
- Contract refusals reach the user as the contract's own assert message. Each wallet phase has its own status, and a
  declined transaction leaves setup resumable.
- Keyboard and screen readers: a skip link, labelled controls, a modal confirmation before each irreversible action
  (revoking, abandoning a deployment), and polite live regions for results.
- Robust under a flaky indexer. Preview's indexer can lag a fresh deployment, so reads that race one wait up to two
  minutes; a call retries only its opening state read, never once 1AM has the transaction. A transaction that went
  through is never reported as failed because the read after it failed, overlapping reads cannot land out of order,
  and disconnecting cancels an unlock or setup still running.

## Development

```sh
npm run compile        # compactc 0.36.1 → contracts/src/managed/halalproof (needs the Compact toolchain)
npm test               # contract + app tests
npm run check          # prettier --check, eslint, tsc (both workspaces), tests
npm run build          # production bundle in app/dist, ZK artifacts included
```

CI (`.github/workflows/ci.yml`) installs the pinned Compact toolchain and runs format, lint and type checks. It then
recompiles the contract and fails if the committed generated code differs from the compiler's output. Finally it runs
both test suites, builds, and audits the runtime dependencies.

### Tests

| Suite                                   | Tests | Covers                                                                                                                                         |
| --------------------------------------- | ----: | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `contracts/src/test/halalproof.test.ts` |    41 | registration, attestation, revocation, certification checks, supplier commitments, selective disclosure                                        |
| `contracts/src/test/reader.test.ts`     |     4 | read-only circuits on serialized state match the simulator                                                                                     |
| `app/src/demo.test.ts`                  |     7 | the screens' registry calls against the real contract, including a product registered from the form                                            |
| `app/src/verify.test.ts`                |     6 | the public page's reading: certified, pending, revoked, expired, unknown; issuer pinning; QR capacity                                          |
| `app/src/wallet.test.ts`                |     6 | 1AM detection and DUST readiness                                                                                                               |
| `app/src/lib/*.test.ts`                 |    26 | routing (damaged links never fall back to the simulator), label names, added-product manifests, formatting, indexer retry, proof server checks |

The contract suite includes the attacks that matter:

- someone other than the manufacturer committing a supplier flag first;
- flipping a rejected supplier to approved, even when the manifest carries both leaves;
- answering with anyone's key but the manufacturer's;
- guessing a supplier's slot, even with the manufacturer's public key;
- committing a flag after the certificate is issued;
- replaying a challenge;
- reading an answer under someone else's nonce;
- querying after expiry or revocation;
- committing, attesting or rotating after a revocation.

There are also two browser checks, run in headless Chrome (`puppeteer-core`):

```sh
cd app
npm run build && npx vite preview --port 4199 &    node scripts/wallet-ui.mjs
npx vite --port 5199 &                             node scripts/chain-smoke.mjs
```

- **`wallet-ui.mjs`** first exercises the simulator: check, revoke, QR code and public page. It then confirms that the
  activity log survives the round trip and that the Preview log starts empty. Next it walks Preview with a stand-in 1AM:
  detect, connect, unlock with a masked passphrase, then a deployment that reaches the wallet and is declined. Last, it
  loads the public pages and the console at 390 px wide and checks that nothing overflows horizontally. Then it
  registers a product through the form, takes it through commit, attest and a supplier check, opens its public page,
  and confirms that a link carrying another name is flagged.
- **`chain-smoke.mjs`** loads the Preview code path without a wallet. It covers the indexer, the ZK artifacts checked
  against the compiler's integrity manifest, the encrypted private-state store, and providers built over a stand-in
  connector.

## Status

Done:

- The contract compiles to 8 circuits, and 45 contract tests and 45 app tests pass.
- The console and the public page build and run with no console errors.
- Neither overflows horizontally from 390 to 1440 px.
- 1AM is integrated for Preview. It proved the deploy, registrations, attestations and supplier commits; answering a
  supplier check needs a local proof server (one `docker run`), because 1AM's prover refuses its 172 MB key.
- The contract is deployed on Preview from a funded 1AM wallet, and deploy, register, commit, attest, answer and revoke
  have all gone on chain (24 transactions over two deployments, listed above). The public page reads them back from
  the Preview indexer.

Open, honestly:

- The sample catalogue (product, maker and supplier names) is illustrative. Products can be added from the console,
  with the manifest typed in by hand; a real deployment would load it from the manufacturer's own systems.

## License

Apache-2.0. See [LICENSE](LICENSE).
