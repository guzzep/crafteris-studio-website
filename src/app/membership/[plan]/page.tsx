import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { membershipPlans } from "@/lib/membership-plans";
import { pageSeo } from "@/lib/seo";
import { studioContact, studioEmailLink } from "@/lib/studio-contact";
import styles from "../../support.module.css";

type Props = { params: Promise<{ plan: string }> };

export function generateStaticParams() {
  return membershipPlans.map(plan => ({ plan: plan.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { plan: slug } = await params;
  const plan = membershipPlans.find(item => item.slug === slug);
  if (!plan) notFound();
  return pageSeo(`/membership/${plan.slug}`, plan.name, plan.description, "/membership-page/membership-hero.png");
}

export default async function MembershipPlanPage({ params }: Props) {
  const { plan: slug } = await params;
  const plan = membershipPlans.find(item => item.slug === slug);
  if (!plan) notFound();

  const interestLink = studioEmailLink(
    `Membership interest: ${plan.name}`,
    `Hello Crafteris Studio,\n\nPlease let me know when ${plan.name} is available.\n\nName: \n`,
  );

  return (
    <>
      <Header />
      <main className={styles.page}>
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <p className={styles.eyebrow}>Studio membership</p>
            <h1>{plan.name}</h1>
            <p>{plan.price}</p>
          </div>
        </section>
        <div className={styles.content}>
          <section className={styles.card}>
            <h2>What’s included</h2>
            <p>{plan.description}</p>
            <p><Link href="/membership-terms">Read the membership terms</Link></p>
          </section>
          <section className={styles.card}>
            <h2>Register your interest</h2>
            <p>Online purchase isn’t open yet. Register your interest and we’ll let you know when this membership is available.</p>
            <div className={styles.actions}>
              <a className={styles.primary} href={interestLink}>Register your interest by email</a>
              <Link className={styles.secondary} href="/membership">Compare memberships</Link>
            </div>
            <p>You can also email {studioContact.email} and mention {plan.name}.</p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
