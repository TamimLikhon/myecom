import Link from 'next/link';

export default function WarrantyPolicyPage() {
  return (
    <main className="min-h-screen py-12">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2.5 rounded-xl bg-primary/10">
            <span className="text-2xl">🛡️</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold">Warranty Policy</h1>
            <p className="text-sm text-base-content/60 mt-1">
              Last updated: June 2026
            </p>
          </div>
        </div>

        <div className="space-y-8 text-base-content/80 leading-relaxed">
          <section className="card bg-base-200/50 border border-base-content/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-3">Standard Warranty Coverage</h2>
            <p>
              All products sold through Ecomore come with a <strong>12-month standard warranty</strong> from the date of
              purchase, covering manufacturing defects in materials and workmanship under normal use.
            </p>
          </section>

          <section className="card bg-base-200/50 border border-base-content/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-3">What is Covered</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Manufacturing defects that affect product functionality</li>
              <li>Hardware failures not caused by accidental damage or misuse</li>
              <li>Battery defects resulting in capacity below 80% within the warranty period</li>
              <li>Screen defects (dead pixels, discoloration) present at the time of delivery</li>
            </ul>
          </section>

          <section className="card bg-base-200/50 border border-base-content/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-3">What is NOT Covered</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Damage caused by accident, abuse, misuse, liquid contact, fire, or other external causes</li>
              <li>Cosmetic damage including scratches, dents, and broken plastic on ports</li>
              <li>Damage caused by unauthorized modifications or repairs</li>
              <li>Loss or theft of the product</li>
              <li>Normal wear and tear (including gradual battery capacity reduction)</li>
              <li>Products with removed or defaced serial numbers</li>
            </ul>
          </section>

          <section className="card bg-base-200/50 border border-base-content/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-3">How to Make a Claim</h2>
            <ol className="list-decimal pl-5 space-y-2">
              <li>
                Contact our support team at{' '}
                <span className="text-primary font-medium">support@ecomore.com</span> with your
                order number and a description of the issue.
              </li>
              <li>
                Our team will review your claim within <strong>2 business days</strong> and may
                request additional information or photos.
              </li>
              <li>
                If approved, you will receive a prepaid return shipping label. Products must be
                returned in original packaging or equivalent protective packaging.
              </li>
              <li>
                Once received and inspected, we will repair, replace, or refund the product
                at our discretion within <strong>10 business days</strong>.
              </li>
            </ol>
          </section>

          <section className="card bg-base-200/50 border border-base-content/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-3">Refund Processing</h2>
            <p>
              Approved refunds will be processed to the original payment method within{' '}
              <strong>5-7 business days</strong> after the returned product is inspected.
              Shipping costs are non-refundable unless the return is due to our error.
            </p>
          </section>

          <section className="card bg-base-200/50 border border-base-content/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-3">Extended Warranty</h2>
            <p>
              Extended warranty plans are available for select products at checkout. Extended
              warranties provide additional coverage beyond the standard 12-month period and
              may include accidental damage protection. Please refer to the specific extended
              warranty terms provided at the time of purchase.
            </p>
          </section>

          <div className="text-center pt-4">
            <p className="text-sm text-base-content/40">
              For questions about our warranty policy, contact{' '}
              <span className="text-primary font-medium">support@ecomore.com</span>
            </p>
            <Link
              href="/"
              className="btn btn-ghost btn-sm rounded-lg mt-4"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
