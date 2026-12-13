import { useEffect, useRef, useState } from "react";
import type { Decision } from "../../../shared/ai";
import { elves } from "../../../shared/personas";
import type { Gift } from "../../../shared/results";
import { Button } from "../../components/Button";

type Props = {
  gifts: Gift[];
  decision: Decision;
  onReplay: () => void;
  onEdit: () => void;
  onRestart: () => void;
};

const price = (gift?: Gift) =>
  gift &&
  `${gift.priceMin.toLocaleString("en")} to ${gift.priceMax.toLocaleString("en")} ${gift.currency}, estimated`;

export function Verdict({
  gifts,
  decision,
  onReplay,
  onEdit,
  onRestart,
}: Props) {
  const [open, setOpen] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const primary = decision.primary_recommendation;
  const backup = decision.backup_recommendation;
  const find = (id: string) => gifts.find((gift) => gift.id === id);

  useEffect(() => {
    if (open) titleRef.current?.focus();
  }, [open]);

  if (!open) {
    return (
      <section className="flex flex-col items-center py-20 text-center">
        <h1 className="font-display text-4xl font-bold">Santa has decided.</h1>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-10 size-40 cursor-pointer rounded-full bg-berry font-display text-xl font-bold ring-4 ring-gold transition-transform hover:scale-105 motion-reduce:transition-none"
        >
          Break the seal
        </button>
      </section>
    );
  }

  return (
    <section className="mx-auto my-10 max-w-2xl bg-cream p-2 text-ink transition-all duration-700 motion-reduce:transition-none starting:translate-y-6 starting:opacity-0 [&_:focus-visible]:outline-berry">
      <div className="space-y-4 border border-gold px-5 py-10 sm:px-10">
        <p className="text-center font-bold">Santa’s choice</p>
        <h1
          ref={titleRef}
          tabIndex={-1}
          className="text-center font-display text-4xl font-bold text-balance text-berry"
        >
          {primary.candidate_title}
        </h1>
        <p className="text-center">{price(find(primary.candidate_id))}</p>
        <p className="text-lg leading-relaxed">{primary.why_it_wins}</p>
        <p>
          <strong>The trade-off:</strong> {primary.meaningful_trade_off}
        </p>
        <p>
          <strong>Santa’s tip:</strong> {primary.mitigation_tip}
        </p>
        <blockquote className="border-y border-gold py-5 text-center font-display text-2xl">
          {decision.christmas_verdict}
        </blockquote>

        <h2 className="pt-2 font-bold">Backup gift</h2>
        <p className="font-display text-2xl">{backup.candidate_title}</p>
        <p>{price(find(backup.candidate_id))}</p>
        <p>{backup.why_backup_is_appropriate}</p>
        <p>{backup.when_to_choose_backup_instead}</p>

        <h2 className="pt-2 font-bold">How Santa weighed the elves</h2>
        {decision.arbitration_summary.competing_arguments_weighed.map(
          (item) => (
            <p key={item.elf}>
              <strong>
                {elves.find((elf) => elf.id === item.elf)?.name},{" "}
                {item.santa_assessment.replace("_", " ")}:
              </strong>{" "}
              {item.reasoning}
            </p>
          ),
        )}

        <div className="flex flex-wrap justify-center gap-6 pt-4">
          <Button onClick={onRestart}>Find another gift</Button>
          <Button variant="quiet" className="!text-ink" onClick={onEdit}>
            Edit your letter
          </Button>
          <Button variant="quiet" className="!text-ink" onClick={onReplay}>
            Hear the debate again
          </Button>
        </div>
      </div>
    </section>
  );
}
