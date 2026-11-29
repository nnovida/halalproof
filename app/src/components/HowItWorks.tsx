export function HowItWorks() {
  return (
    <section className="how" aria-labelledby="how-title">
      <h2 className="how__title" id="how-title">
        How a certificate is issued and checked
      </h2>
      <ol className="steps">
        <li>
          <b>Register</b>
          <span>
            The certification body records the product with its manifest root, a salted commitment, the assigned auditor
            and the manufacturer.
          </span>
        </li>
        <li>
          <b>Commit suppliers</b>
          <span>
            Before certification, the manufacturer commits each supplier’s approval flag, once. From then on it cannot
            be changed.
          </span>
        </li>
        <li>
          <b>Attest</b>
          <span>The auditor proves it holds the opening of the manifest commitment and sets an expiry.</span>
        </li>
        <li>
          <b>Verify</b>
          <span>Anyone scans the label, or challenges one supplier, and receives a single yes or no.</span>
        </li>
      </ol>
    </section>
  );
}
