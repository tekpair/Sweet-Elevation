// Shared by the custom quote, Weddings & Events and wholesale forms.
// Keep the visible agreement, downloaded copy and recorded version in sync.
const bakeryTerms = (() => {
  const get = id => document.getElementById(id);
  let termsVersion;

  function init(form) {
    const slot = form.querySelector('[data-order-terms]');
    if (slot.querySelector('#accept-terms')) return get('terms-dialog');
    slot.innerHTML = `<div class="consent">
  <input type="checkbox" id="accept-terms" name="Order terms accepted" value="Yes" data-required required aria-labelledby="terms-consent">
  <span id="terms-consent"><label for="accept-terms">I have read and agree to Sweet Elevation Bakery’s order terms and conditions found</label> <button id="open-terms" type="button" aria-haspopup="dialog" aria-controls="terms-dialog" aria-label="Read Sweet Elevation Bakery’s order terms and conditions">here</button>. <b class="req-star">*</b></span>
</div>`;
    document.body.insertAdjacentHTML('beforeend', dialogMarkup);
    const terms = get('terms-dialog');
    if (form.id !== 'quote-form') {
      slot.firstElementChild.classList.add('ack-item');
      get('back-to-quote').textContent = 'Back to form';
    }
    const orderTerms = terms.querySelector('.terms-copy');
    termsVersion = orderTerms.querySelector('time').dateTime;
    get('open-terms').addEventListener('click', () => {
      terms.showModal();
      orderTerms.scrollTop = 0;
    });
    get('close-terms').addEventListener('click', () => terms.close());
    get('back-to-quote').addEventListener('click', () => terms.close());
    terms.addEventListener('close', () => {
      get('open-terms').focus({preventScroll:true});
    });
    get('save-terms').addEventListener('click', () => {
      const lines = Array.from(terms.querySelectorAll('.terms-bakery, h2, h3, h4, p, li'),
        el => (el.tagName === 'LI' ? '• ' : '') + el.textContent);
      const url = URL.createObjectURL(new Blob([lines.join('\n\n')], {type:'text/plain;charset=utf-8'}));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Sweet-Elevation-Bakery-Order-Terms-' + termsVersion + '.txt';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    });
    return terms;
  }

  function record(data) {
    data.set('Order terms accepted', get('accept-terms').checked ? 'Yes' : 'No');
    data.set('Order terms effective date', termsVersion);
    data.set('Order terms agreement', get('terms-consent').textContent.replace('*', '').trim());
    data.set('Acceptance submitted at (UTC)', new Date().toISOString());
  }

  const dialogMarkup = `<dialog id="terms-dialog" class="quote-dialog" aria-labelledby="terms-title">
  <div class="quote-head">
    <div>
      <div class="terms-bakery">SWEET ELEVATION BAKERY</div>
      <h2 id="terms-title">Terms &amp; <em>Conditions</em></h2>
    </div>
    <button type="button" id="close-terms" class="quote-close" aria-label="Close terms and conditions" autofocus>
      <svg viewBox="0 0 24 24" height="23" width="23" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>
  </div>
  <article class="quote-body terms-copy" aria-label="Order terms and conditions" tabindex="0">
    <p class="effective"><strong>Effective Date: <time datetime="2026-12-26">December 26, 2026</time></strong></p>
    <p>These Terms and Conditions apply to all orders placed with Sweet Elevation Bakery ("the Bakery") unless otherwise specified in a separate written agreement. The individual purchasing or authorizing an order is referred to as "the Client."</p>
    <p>By accepting a quote, signing an agreement, submitting payment, electronically accepting these Terms, or otherwise authorizing production, the Client acknowledges that they have reviewed, understood and agreed to these Terms and Conditions.</p>
    <h4>IMPORTANT PAYMENT &amp; REFUND NOTICE</h4>
    <p><strong>ALL ORDERS MUST BE PREPAID. PAYMENT IS NOT ACCEPTED AT PICKUP OR DELIVERY.</strong></p>
    <p>Due to the custom and perishable nature of our products, deposits, reservation fees and final payments are nonrefundable as outlined below, except where otherwise required by law.</p>
    <h3>1. Orders, Reservations &amp; Payment</h3>
    <p>A quote or invoice does not guarantee availability or reserve a date. An order is confirmed only when all required acceptance steps, payments and agreements have been completed and the Bakery has confirmed the order.</p>
    <p>Unless otherwise specified in writing:</p>
    <ul>
      <li>Orders must be paid in full no later than <strong>five days prior</strong> to the scheduled pickup, delivery or event date.</li>
      <li>Last-minute orders approved within five days require immediate payment in full.</li>
      <li>Quotes are valid through their stated expiration date.</li>
      <li>Production will not begin or continue on unpaid orders.</li>
    </ul>
    <p>Failure to meet payment or acceptance deadlines may result in cancellation, release of the reserved date and forfeiture of nonrefundable payments, as permitted by law.</p>
    <p>Nonrefundable deposits and reservation fees compensate the Bakery for reserving production capacity, consultations, administrative work, planning and potential lost business.</p>
    <p>The Bakery reserves the right to decline unconfirmed orders for any lawful reason, including limited availability, incomplete information, safety concerns or unreasonable design requirements. Applicable taxes and required charges will be reflected in the invoice total.</p>
    <h3>2. Cancellations &amp; Refunds</h3>
    <p>All cancellation requests must be submitted in writing.</p>
    <p>Because production time, ingredients and materials are reserved specifically for each order, the following are nonrefundable, except where otherwise required by law:</p>
    <ul>
      <li>Deposits and reservation fees identified as nonrefundable.</li>
      <li>Payments once final payment has been made.</li>
      <li>Payments for orders cancelled within five days of the scheduled date.</li>
      <li>Costs incurred for ingredients, supplies, custom materials, administrative work and design services.</li>
      <li>Orders for which production has already begun.</li>
      <li>Missed or abandoned orders.</li>
    </ul>
    <p>Before final payment becomes due, the Bakery may, at its discretion, issue a partial refund or account credit after deducting applicable fees and costs already incurred. Approved credits must be documented in writing and may be subject to expiration, availability and other restrictions.</p>
    <p><strong>Cancellation by the Bakery:</strong> If the Bakery cannot fulfill an order, provide a reasonable substitution or arrange an acceptable rescheduled date, the Client will receive a refund for the portion of the order that cannot be fulfilled. The Bakery is not responsible for associated expenses or consequential losses except where liability cannot legally be excluded.</p>
    <h3>3. Order Approval &amp; Changes</h3>
    <p>The Client is responsible for reviewing all quotes, invoices, order forms and written correspondence before accepting an order or submitting payment.</p>
    <p>Acceptance confirms approval of all order details, including product type, quantity, size, estimated servings, flavors, fillings, frostings, colors, design, spelling, names, ages, dates, decorations, dietary requests, pickup or delivery information and pricing.</p>
    <p>The Bakery is not responsible for errors contained in details reviewed and approved by the Client.</p>
    <p>All changes must be requested in writing, preferably before final payment. Changes requested after final payment are subject to approval, availability and additional charges.</p>
    <p><strong>NO CHANGES ARE PERMITTED WITHIN SEVEN DAYS OF THE SCHEDULED PICKUP, DELIVERY OR EVENT DATE.</strong></p>
    <p>Changes are not considered approved until confirmed in writing by the Bakery and any additional balance has been paid. Verbal requests and unconfirmed changes are not binding.</p>
    <h3>4. Custom Designs &amp; Artistic Interpretation</h3>
    <p>All products are individually handcrafted. By placing a custom order, the Client acknowledges that artistic interpretation and natural variations are inherent to handmade products.</p>
    <p><strong>Inspiration Images:</strong> Photographs and reference images are used strictly as inspiration unless otherwise agreed upon in writing. Exact duplication of another artist's work is not guaranteed. Differences in equipment, techniques, materials, proportions and experience may affect the final result.</p>
    <p><strong>Artistic Discretion:</strong> The Client authorizes the Bakery to exercise professional judgment based on its decorating style, the approved written description, available materials, edible mediums, structural requirements, food safety and reasonable production limitations.</p>
    <p><strong>Color Matching:</strong> Reasonable efforts will be made to achieve requested colors; however, exact matching is not guaranteed. Lighting, photography, screen settings, ingredients, edible color formulations, temperature and humidity may affect the finished appearance. Highly saturated colors may temporarily stain the mouth, teeth, skin or clothing and may affect flavor or texture.</p>
    <p><strong>Handmade Variations:</strong> Minor differences in color, piping, lettering, placement, proportions, shape, texture, pattern and decorative details are normal and are not considered defects.</p>
    <p><strong>AI-Generated &amp; Digitally Altered Images:</strong> Artificial intelligence, digitally rendered images, filters and heavily edited photographs may depict designs that are structurally, physically or artistically unrealistic. Such images are accepted as inspiration only, without guarantees regarding duplication, detail, color, texture or proportions.</p>
    <p><strong>Design Adjustments:</strong> The Bakery may make reasonable adjustments for stability, transportation, food safety, ingredient availability, serving requirements or overall visual balance while maintaining the approved theme and general appearance.</p>
    <h3>5. Materials, Decorations &amp; Serving Estimates</h3>
    <p>Ingredients, decorations, flowers, packaging and other supplies are subject to availability. The Bakery may substitute materials of equal or greater quality while preserving the overall theme, value and appearance of the order.</p>
    <p>Products may contain non-edible components, including toppers, dowels, supports, wires, picks, skewers, ribbons and decorative accessories. The Client is responsible for removing these items before cutting or serving.</p>
    <p>Client-provided items must be delivered by the specified deadline. The Bakery is not responsible for defects, contamination, delays, damage or sizing issues associated with items supplied by the Client or another vendor.</p>
    <p>The Client and florist are responsible for ensuring that fresh flowers supplied for an order are appropriate for use near food. The Bakery reserves the right to refuse unsafe, unsanitary, unstable or unsuitable items.</p>
    <p>Serving estimates are approximate and depend on cutting and portion sizes. The Client is responsible for selecting an appropriate product size and communicating serving instructions.</p>
    <p><strong>Intellectual Property:</strong> The Client is responsible for obtaining necessary permissions for copyrighted or trademarked images, logos, characters and artwork. The Bakery may refuse reproduction or offer an inspired alternative when intellectual-property concerns arise.</p>
    <h3>6. Allergies &amp; Dietary Accommodations</h3>
    <p><strong>Sweet Elevation Bakery is not an allergen-free facility.</strong></p>
    <p>Our products contain or are prepared in a shared kitchen that processes wheat, eggs, milk, soy, peanuts, tree nuts and other common allergens. We cannot guarantee the absence of allergens or cross-contact.</p>
    <p>The Bakery cannot safely accommodate individuals with severe or life-threatening food allergies.</p>
    <p>Products described as gluten-friendly, vegan-friendly or otherwise modified for dietary preferences are prepared in a shared kitchen and are not suitable for individuals with severe allergies, celiac disease or medically required allergen avoidance.</p>
    <p>Dietary requests must be disclosed before order acceptance and confirmed in writing by the Bakery.</p>
    <p>The Client is responsible for informing guests and recipients of potential allergens and dietary limitations. Consumption is at the Client's and recipients' own risk, except where liability cannot legally be excluded.</p>
    <h3>7. Pickup &amp; Delivery</h3>
    <h4>Pickup</h4>
    <p>Orders must be collected on the scheduled date and within the agreed pickup window or applicable business hours unless alternative arrangements have been approved in writing.</p>
    <p>The Client may designate an authorized representative. Acceptance by that representative constitutes acceptance by the Client. The representative must have accurate order information, appropriate transportation and an understanding of product handling instructions.</p>
    <p><strong>Missed Pickups:</strong> Orders not collected by closing on the scheduled date may be considered abandoned. The Bakery is not obligated to provide reminders or guarantee product availability beyond the scheduled date.</p>
    <p>Abandoned products may be refrigerated, frozen, disposed of or otherwise handled as reasonably appropriate. No refunds, credits, replacements or complimentary remakes will be provided for missed pickups, except where required by law. Subsequent pickup arrangements require written approval and are subject to availability.</p>
    <h4>Delivery</h4>
    <p>Delivery is available only when included in the accepted order. Delivery times are estimates or designated windows unless an exact time has been expressly guaranteed in writing.</p>
    <p>The Client must provide accurate addresses, contact information, parking and access instructions, venue information and an authorized recipient.</p>
    <p>Delays may occur due to traffic, weather, road closures, venue restrictions or circumstances outside the Bakery's reasonable control. Additional waiting time, parking fees, tolls, access difficulties or location changes may result in additional charges.</p>
    <p>If no authorized recipient is available, the Bakery may return the product, leave it only with written authorization or take another reasonable action.</p>
    <p>Responsibility transfers to the Client upon accepted delivery.</p>
    <h3>8. Inspection, Acceptance &amp; Product Concerns</h3>
    <p>The Client or authorized representative must inspect the visible condition of the order at pickup or delivery.</p>
    <p>Concerns involving visible design, color, spelling, quantity, decorations or external damage should be reported before the product leaves the Bakery's possession whenever reasonably possible. The Bakery must be given a reasonable opportunity to inspect and, when practical, correct the concern.</p>
    <p>Once accepted, the visible condition and design are considered approved. This does not prevent the Client from reporting issues that could not reasonably have been discovered during inspection.</p>
    <p>Concerns involving flavor, filling, internal condition or other non-visible issues must be reported in writing <strong>within 24 hours of pickup or delivery</strong>, subject to applicable consumer rights.</p>
    <p>The Client must provide:</p>
    <ul>
      <li>Order name and number.</li>
      <li>A description of the concern.</li>
      <li>Clear photographs or video.</li>
      <li>Relevant transportation, storage and handling information.</li>
      <li>Additional information reasonably requested by the Bakery.</li>
    </ul>
    <p>The remaining product, packaging and relevant decorations must be retained for inspection when requested.</p>
    <p>The Bakery may be unable to investigate claims involving products that have been consumed, discarded, altered, improperly stored or otherwise made unavailable for inspection.</p>
    <p>Submitting a complaint does not automatically entitle the Client to a refund, credit or replacement.</p>
    <h3>9. Transportation, Storage &amp; Product Care</h3>
    <p>The Client assumes responsibility for proper transportation, storage, handling, display and serving after pickup or accepted delivery.</p>
    <p>Cakes and delicate products should be transported on a clean, flat, level vehicle floor in a cool, air-conditioned vehicle, never on a seat, lap or uneven surface.</p>
    <p>The Bakery is not responsible for damage or deterioration caused by improper handling after acceptance, including:</p>
    <ul>
      <li>Sudden stops, sharp turns or excessive vehicle movement.</li>
      <li>Improper refrigeration, storage, transportation or display.</li>
      <li>Heat, sunlight, freezing temperatures, humidity or outdoor conditions.</li>
      <li>Moving, altering or improperly serving the product.</li>
      <li>Actions of guests, children, pets, venue staff or third-party vendors.</li>
      <li>Failure to follow provided care instructions.</li>
    </ul>
    <p>Outdoor events carry additional risks, including wind, rain, insects, heat and uneven surfaces. The Client is responsible for maintaining appropriate environmental and serving conditions.</p>
    <h3>10. Refunds, Credits &amp; Remedies</h3>
    <p><strong>All sales are final except where otherwise required by law or expressly approved by the Bakery in writing.</strong></p>
    <p>The following generally do not qualify for refunds, credits or replacements:</p>
    <ul>
      <li>Subjective dissatisfaction with artistic interpretation.</li>
      <li>Minor color, design or handmade variations.</li>
      <li>Differences from inspiration or AI-generated images.</li>
      <li>Changes in personal preference.</li>
      <li>Errors contained in Client-approved order details.</li>
      <li>Failure to review the order description or care instructions.</li>
      <li>Damage resulting from improper transportation, storage or handling after acceptance.</li>
      <li>Missed pickups or dissatisfaction with serving sizes resulting from cutting methods.</li>
      <li>Complaints without sufficient evidence or involving products unavailable for inspection.</li>
    </ul>
    <p>When the Bakery determines that a material error occurred for which it is responsible, an appropriate remedy may include correction, replacement, partial refund, store credit or a full refund of the affected item.</p>
    <p>Remedies are determined based on the nature and extent of the issue, the portion of the order affected and whether the Bakery was provided a reasonable opportunity to resolve the concern.</p>
    <p>Except where otherwise required by law, remedies are limited to the amount paid for the affected product or portion of the order.</p>
    <h3>11. Payment Authorization, Disputes &amp; Fraud</h3>
    <p>By submitting payment, the Client confirms that they are the authorized cardholder or have legal permission to use the selected payment method.</p>
    <p>The Client authorizes the amount charged and acknowledges the purchased products, services, scheduled fulfillment details, refund policy and these Terms and Conditions.</p>
    <p>The Client agrees not to knowingly submit false, fraudulent or misleading payment disputes, including false claims of unauthorized transactions, nonreceipt, cancellation, promised refunds, incorrect charges or material discrepancies.</p>
    <p>The Bakery reserves the right to dispute inaccurate or unsupported chargebacks and provide relevant documentation to financial institutions, payment processors and card networks, including accepted quotes, invoices, electronic acceptance records, payment authorizations, correspondence, design approvals, photographs, pickup and delivery records, signatures, lawfully maintained surveillance records and refund records.</p>
    <p>The Client authorizes disclosure of relevant transaction information for the investigation or defense of payment disputes.</p>
    <p>The Bakery may request identification or additional payment verification and may decline or cancel orders reasonably suspected of fraud, misrepresentation, unauthorized payment or unlawful activity.</p>
    <p>Nothing in this section restricts legitimate payment disputes or legally protected cardholder and consumer rights.</p>
    <h3>12. Photography &amp; Promotional Use</h3>
    <p>The Bakery reserves the right to photograph or record completed products for its portfolio, website, social media, advertising, printed marketing, educational content and other promotional purposes.</p>
    <p>Private contact information will not intentionally be published. The Bakery will not separately identify Clients or event guests by name without authorization.</p>
    <p>Requests to exclude an order from promotional use must be submitted and approved in writing before the scheduled pickup or delivery date.</p>
    <h3>13. Force Majeure &amp; Limitation of Liability</h3>
    <p>The Bakery is not responsible for delays, modifications or inability to perform resulting from circumstances beyond its reasonable control, including severe weather, natural disasters, fire, utility or equipment failures, government restrictions, public emergencies, supply shortages, ingredient recalls, transportation interruptions, labor disruptions, serious illness, injury or death.</p>
    <p>When reasonably possible, the Bakery may offer substitutions, modified designs, revised fulfillment arrangements, rescheduling, account credits or refunds for the unfulfilled portion of an order.</p>
    <p>To the fullest extent permitted by law, the Bakery is not responsible for indirect, incidental, special or consequential damages, including replacement expenses, venue costs, travel expenses, lost income or emotional distress.</p>
    <p>The Bakery is not responsible for bodily injury or property damage resulting from improper transportation, handling, storage, display, serving or consumption following acceptance, to the extent permitted by law.</p>
    <p>The Bakery's total liability arising from an order shall not exceed the amount paid for the affected product or portion of the order, except where otherwise required by law.</p>
    <p>Nothing in these Terms excludes or limits liability arising from intentional misconduct, reckless conduct, gross negligence or any other liability that cannot legally be excluded.</p>
    <h3>14. Communications, Agreements &amp; Governing Law</h3>
    <p>The Client is responsible for providing accurate contact information, monitoring order-related communications and responding by required deadlines.</p>
    <p>Written communications may include emails, text messages, electronic order forms, invoice notes and customer-management-system messages. The Bakery is not responsible for delays caused by the Client's failure to respond, approve information or review communications.</p>
    <p>Electronic signatures, acceptance boxes, online quote acceptance, payment submissions and electronic records may serve as documentation of the Client's agreement.</p>
    <p>Separate written agreements may apply to weddings, large events, rentals, classes, wholesale orders, deliveries and other specialized services. Where a conflict exists, the more specific written agreement will control.</p>
    <p><strong>Governing Law:</strong> These Terms are governed by the laws of the State of New York, without regard to conflict-of-law principles, except where another law is required to apply. Legal proceedings shall be brought in a court of proper jurisdiction and venue, subject to applicable consumer rights.</p>
    <p><strong>Severability:</strong> If any provision is determined to be invalid or unenforceable, the remaining provisions shall remain in effect.</p>
    <p><strong>No Waiver:</strong> A courtesy, exception, refund, credit, remake or decision not to enforce a provision does not establish a precedent or waive the Bakery's right to enforce these Terms in the future.</p>
    <p><strong>Entire Agreement:</strong> The accepted quote, invoice, order form, approved written correspondence, applicable separate agreements and these Terms constitute the complete agreement between the Client and the Bakery. Unconfirmed verbal statements, requests or promises are not binding.</p>
    <h3>15. Client Acknowledgment</h3>
    <p>By accepting an order, electronically agreeing to these Terms or submitting payment, the Client confirms that they:</p>
    <ul>
      <li>Have reviewed and approved all order details.</li>
      <li>Understand that custom products are handcrafted and inspiration images do not guarantee exact duplication.</li>
      <li>Understand the Bakery's allergy and dietary warnings.</li>
      <li>Accept the payment, cancellation and refund policies.</li>
      <li>Understand pickup, delivery, inspection and product care responsibilities.</li>
      <li>Authorize the submitted payment.</li>
      <li>Have reviewed and agree to be bound by these Terms and Conditions.</li>
    </ul>
    <p>The Client is encouraged to retain a copy of the accepted order and these Terms for their records.</p>
    <hr>
    <p><strong>Sweet Elevation Bakery</strong></p>
    <p>356 Troy Schenectady Road</p>
    <p>Latham, NY 12110</p>
    <p>www.sweetelevationbakery.com</p>
    <p><em>Effective December 26, 2026</em></p>
  </article>
  <div class="quote-bottom terms-actions">
    <button type="button" id="save-terms">Save a copy</button>
    <button type="button" id="back-to-quote" class="btn btn-primary">Back to quote</button>
  </div>
</dialog>`;
  return {init, record};
})();
