import { LegalPage } from './legal/LegalPage';
export default function ContactPage() {
  return <LegalPage eyebrow="WE'RE HERE TO HELP" title="Contact & Support" intro="Questions about the course or an existing enrolment? Contact the 3dprintingmillinaire team by email." sections={[
    { title: 'Email support', paragraphs: ['Write to 3dprintingmillinaire@gmail.com. For the fastest help, use the email address you entered during enrolment and briefly describe your question.'] },
    { title: 'Payment or access issue', paragraphs: ['Include your Razorpay payment or order ID if you have it, payment date and a short description of what happened. Do not email card details, UPI PINs or passwords. If your payment appears debited but the confirmation page did not appear, contact us before paying again.'] },
    { title: 'Privacy, cancellation or complaints', paragraphs: ['Use the same support email for data requests, privacy grievances, cancellations and refund requests. Our Privacy Policy and Refund & Cancellation Policy explain the information to provide and the applicable process.'] },
  ]} />;
}
