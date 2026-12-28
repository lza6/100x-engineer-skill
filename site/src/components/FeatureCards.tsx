import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

type Lang = "zh" | "en";

const CARDS: Record<Lang, { title: string; body: string }[]> = {
  zh: [
    {
      title: "放手让它做",
      body: "说一句话，然后去忙别的。`/100x-cook` 会弄清楚一个完整成品需要什么，包括那些你没想到要提前说明的部分。",
    },
    {
      title: "或者只交给它一件事",
      body: "`/100x` 先掂量工作量：修复、功能，还是整个应用；然后按对的方式把它做完。",
    },
    {
      title: "它拿证据收尾",
      body: "截图、性质台账、第二模型评审、可复算的回执——在能给你演示之前，它不会说“做完了”。",
    },
  ],
  en: [
    {
      title: "Let it cook",
      body: "Say one line and walk away. `/100x-cook` works out what a complete product needs, including the parts you did not think to spell out.",
    },
    {
      title: "Or hand it one job",
      body: "`/100x` weighs the scope first — a fix, a feature, or a whole app — then does it the right way.",
    },
    {
      title: "It finishes with proof",
      body: "Screenshots, a property ledger, a second-model review, a receipt you can rerun. It will not say done before it can show you.",
    },
  ],
};

function renderBody(body: string) {
  return body
    .split("`")
    .map((part, index) =>
      index % 2 === 1 ? <code key={index}>{part}</code> : part,
    );
}

export default function FeatureCards({ lang }: { lang: Lang }) {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const cards = CARDS[lang];

  // SSR 与非动画路径都输出普通卡片：无 JS、减少动态效果时内容直接可见。
  if (!mounted || reduce) {
    return (
      <div className="cards">
        {cards.map((card) => (
          <article className="card" key={card.title}>
            <h3>{card.title}</h3>
            <p>{renderBody(card.body)}</p>
          </article>
        ))}
      </div>
    );
  }

  return (
    <div className="cards">
      {cards.map((card, index) => (
        <motion.article
          className="card"
          key={card.title}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.3, ease: "easeOut", delay: index * 0.08 }}
        >
          <h3>{card.title}</h3>
          <p>{renderBody(card.body)}</p>
        </motion.article>
      ))}
    </div>
  );
}
