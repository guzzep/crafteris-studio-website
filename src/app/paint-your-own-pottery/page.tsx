import { studioEmailLink } from "@/lib/studio-contact";
import Image from "next/image";
import { pageSeo } from "@/lib/seo";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import styles from "./paint-your-own-pottery.module.css";

export const metadata = pageSeo("/paint-your-own-pottery", "Pottery Painting in Malta – Paint Your Own Pottery", "Paint your own pottery in Birkirkara, Malta. Choose ready-to-paint ceramics for a two-hour creative session with colours, glazing and firing included.", "/pick-a-piece/paint-pottery.png");
const steps = [
  ["01", "Choose", "Explore 200+ ready-to-paint designs. Pick one piece or several, with a minimum spend of €22 for each painter."],
  ["02", "Paint", "Choose your colours and decorate your pottery. Use the studio’s tools and ask us for guidance along the way."],
  ["03", "We glaze & fire", "Leave your painted pieces with us. We take care of the glazing and kiln firing."],
  ["04", "Collect", "Your pottery is usually ready within 1–2 weeks. We’ll let you know when it’s ready to collect."],
];
const questions = [
  ["How much is the booking deposit?", "€10 per participant, credited against the final purchase. For example, a €28 piece leaves €18 to pay after the deposit."],
  ["Do membership discounts or loyalty rewards apply?", "No. PYOP is a separate experience. Blank bisque purchased as retail is eligible for standard member benefits."],
  ["How does the minimum spend work?", "Pieces start from €5, with a minimum spend of €22 per person painting. Choose one piece or several: each painter’s selection must total at least €22. The minimum applies individually and cannot be shared between painters."],
  ["What is included?", "Your chosen pottery, colours, decorating tools, glazing and firing are included in the price. Your painting session lasts two hours."],
  ["Do I need experience?", "No pottery or painting experience is needed. Start with a simple pattern, experiment with colour or ask us for guidance."],
  ["Can I accompany someone without painting?", "One non-painting adult may accompany a child, subject to seating availability. Other guests occupying a seat are expected to paint and meet the €22 minimum spend per painter. Please let us know when booking if you need an accompanying-adult seat."],
  ["Can I walk in?", "Walk-ins are welcome, subject to available space. Booking is recommended to secure your table."],
  ["When can I collect my pottery?", "Pieces are usually ready for collection within 1–2 weeks. We’ll let you know when they’re ready, so please wait for our notification before coming to collect."],
  ["Can we come as a group?", "Yes—friends, families, birthdays, schools and corporate groups are welcome. Contact us to discuss your group and arrange a suitable visit."],
];
export default async function PaintYourOwnPottery() {
  const supabase = await createClient();
  const { data } = await supabase.from("page_sections").select("image_url").eq("page_key", "paint-your-own-pottery").eq("section_key", "hero").maybeSingle();
  return <div className={styles.page}><Header /><main>
    <section className={styles.hero}>
      <div className={styles.heroContent}><p className={styles.eyebrow}>Paint Your Own Pottery · Birkirkara, Malta</p><h1>Pick a piece.<br />Make it yours.</h1>
        <p className={styles.lead}>Enjoy two creative hours with friends, family or just yourself. Choose from <strong>200+ ready-to-paint designs</strong>, pick your colours and make something uniquely yours. No experience needed.</p>
        <div className={styles.priceNote}><strong>€22 minimum spend per painter</strong><span>Pieces from €5. Your pottery, colours, tools, glazing and firing are included.</span><span>€10 booking deposit per participant, deducted from your final bill.</span></div>
        <div className={styles.actions}><a href={studioEmailLink("Paint Your Own Pottery enquiry")} className={styles.primary}>Enquire about pottery painting</a><Link href="#how-it-works">How it works ↓</Link></div>
      </div><img className={styles.heroImage} src={data?.image_url || "/pick-a-piece/paint-pottery.png"} alt="Decorating pottery with a personal painted design" />
    </section>
    <section className={styles.quickFacts} aria-label="Your visit at a glance">
      <div><strong>2 hours</strong><span>Time to paint and enjoy</span></div><div><strong>All included</strong><span>Pottery, colours, tools, glazing & firing</span></div><div><strong>1–2 weeks</strong><span>Usual collection turnaround</span></div><div><strong>Walk-ins welcome</strong><span>Subject to available space</span></div>
    </section>
    <section className={styles.section} id="how-it-works"><p className={styles.eyebrow}>From shelf to finished piece</p><h2>Four simple steps.</h2><div className={styles.steps}>{steps.map(([number,title,text]) => <article key={number}><span className={styles.number}>{number}</span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className={styles.choice}><Image width={1200} height={800} sizes="(max-width: 700px) 100vw, 600px" src="/pick-a-piece/choose-pottery.png" alt="Ready-to-paint pottery to choose from" /><div><p className={styles.eyebrow}>200+ designs to choose from</p><h2>What will you paint?</h2><p>From a favourite everyday mug to a playful piece for a child, choose something you will enjoy painting and keeping.</p><dl className={styles.examplePrices}>{[["Mugs",25],["Bowls",28],["Plates",30],["Vases",30],["Piggy banks",22],["Decorative figurines",22],["Small ornaments",5]].map(([name,price]) => <div key={name}><dt>{name}</dt><dd>Starting from €{price}</dd></div>)}</dl><p className={styles.small}>Prices vary according to size and design, and include colours, decorating tools, glazing and firing. A minimum spend of €22 per painter applies. Selection varies with availability.</p></div></section>
    <section className={styles.creativity}><div><p className={styles.eyebrow}>No experience needed</p><h2>Make it your way.</h2><p>Try dots, stripes, patterns, names or your own illustration. Keep it simple or get detailed—our colours and decorating tools are here for you, with guidance when you need it.</p><p>Come with a friend, bring the family or enjoy two creative hours to yourself.</p></div><Image width={1200} height={800} sizes="(max-width: 700px) 100vw, 600px" src="/workshops/pottery-painting.png" alt="Painting a personal pottery design" /></section>
    <section className={styles.occasions} aria-labelledby="occasions-heading"><p className={styles.eyebrow}>A little time for creativity</p><h2 id="occasions-heading">Who will you bring?</h2><div className={styles.occasionGrid}>{[["Friends & couples","Catch up, try something different and make a keepsake."],["Families","Spend creative time together and let everyone choose their own design."],["Just for you","Enjoy a quiet creative break at your own pace."]].map(([title,text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className={styles.section}><p className={styles.eyebrow}>Before you visit</p><h2>Good to know.</h2><div className={styles.minimum}><h3>€22 minimum per painter—not per table.</h3><p>Choose one piece or several. If your selection totals less than €22, the minimum spend still applies; if it totals more, you pay the price of your selection.</p></div><div className={styles.faq}>{questions.map(([question,answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
    <section className={styles.group}><div><p className={styles.eyebrow}>Better together</p><h2>Planning a group visit?</h2><p>Celebrate a birthday, make memories with friends or bring your team together over pottery painting.</p></div><Link href="/team-building" className={styles.primary}>Explore groups & team building →</Link></section>
    <section className={styles.final}><h2>Your next piece is waiting.</h2><p>Tell us your preferred date and the number of painters. Walk-ins are welcome when a full table is available.</p><a href={studioEmailLink("Paint Your Own Pottery enquiry")} className={styles.primary}>Enquire about pottery painting</a></section>
  </main><Footer /></div>;
}
