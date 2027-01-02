import React, { useEffect, useMemo, useState } from "react";
import { Bus, Users } from "lucide-react";
import { useVisualDisplay } from "../VisualRegistry";

/**
 * Exact renewal-theory helpers for alternating 2-gap bus schedule:
 * Short gap = 10 - spread, Long gap = 10 + spread.
 * Official average gap is ALWAYS 10.0 min!
 */
function calcScheduleStats(spread: number) {
  const shortGap = 10 - spread;
  const longGap = 10 + spread;
  const probShort = shortGap / 20;
  const probLong = longGap / 20; // exact fraction of clock time inside long gaps
  const expectedGapExperienced = (shortGap * shortGap + longGap * longGap) / 20;
  const expectedWait = expectedGapExperienced / 2;
  const cv = spread / 10; // Spread Ratio = typical spread / average gap (sigma / mu)
  return { shortGap, longGap, probShort, probLong, expectedGapExperienced, expectedWait, cv };
}

function getIntervalInfo(t: number, buses: number[]): { wait: number; gapLen: number } {
  for (let i = 0; i < buses.length - 1; i++) {
    if (t >= buses[i] && t < buses[i + 1]) {
      return { wait: buses[i + 1] - t, gapLen: buses[i + 1] - buses[i] };
    }
  }
  return { wait: 0, gapLen: 10 };
}

/**
 * 1. HOOK VISUAL: Live 60-minute comparison of Clockwork (10m) vs Irregular (2m & 18m).
 * Shows random passenger darts landing mostly in 18m gaps WITHOUT spoiling the exact 8.2m quiz number!
 * Fixed: classifies dots strictly by gapLen > 10 (not remaining wait!), includes a genuine 2m-gap rider (21.1m),
 * starts cleanly at index 0, clamps 60m marker inside border, and keeps dots cleanly below gap labels.
 */
export const InspectionHookVisual: React.FC = () => {
  const { compact, isVisible } = useVisualDisplay();
  // 12 realistic random arrival minutes: 11 fall inside 18m gaps (~92%) and 1 (21.1m) lands in a 2m gap (~8%)!
  const arrivalMinutes = useMemo(
    () => [4.5, 11.4, 21.1, 16.8, 25.3, 31.6, 38.9, 44.6, 52.3, 8.7, 29.0, 57.1],
    []
  );
  const [riderClock, setRiderClock] = useState<number>(compact ? arrivalMinutes.length - 1 : 0);

  useEffect(() => {
    if (!isVisible) return;
    const id = setInterval(() => {
      setRiderClock((c) => (c + 1) % arrivalMinutes.length);
    }, 1050);
    return () => clearInterval(id);
  }, [isVisible, arrivalMinutes.length]);

  const activeRiders = arrivalMinutes.slice(0, riderClock + 1);
  const clockworkBuses = [0, 10, 20, 30, 40, 50, 60];
  const irregularBuses = [0, 2, 20, 22, 40, 42, 60]; // Gaps: 2, 18, 2, 18, 2, 18 (mean = 10.0m!)

  const longGapHits = activeRiders.filter((t) => getIntervalInfo(t, irregularBuses).gapLen > 10).length;

  const renderRail = (
    title: string,
    subtitle: string,
    buses: number[],
    badgeText: string,
    accent: "teal" | "coral",
    highlightLongGaps: boolean
  ) => (
    <div className="rounded-xl p-2.5 sm:p-3 bg-white/[0.04] border border-white/10 space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="min-w-0">
          <div className="text-[10px] sm:text-[11px] font-mono font-semibold text-white leading-snug">
            {title}
          </div>
          <div className="text-[9.5px] font-mono text-white/60 leading-snug">{subtitle}</div>
        </div>
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 ${
            accent === "teal"
              ? "bg-symposium-teal/15 text-symposium-teal border border-symposium-teal/40"
              : "bg-symposium-coral/15 text-symposium-coral border border-symposium-coral/40"
          }`}
        >
          {badgeText}
        </span>
      </div>

      {/* 60-minute timeline bar: labels at top, dots cleanly in lower band */}
      <div className="relative h-10 rounded-lg bg-[#070814] border border-white/10 overflow-hidden">
        {highlightLongGaps &&
          [
            [2, 20],
            [22, 40],
            [42, 60],
          ].map(([start, end], idx) => (
            <div
              key={idx}
              className="absolute inset-y-0 bg-symposium-coral/15 border-x border-symposium-coral/25 flex items-start justify-center pt-0.5"
              style={{
                left: `${(start / 60) * 100}%`,
                width: `${((end - start) / 60) * 100}%`,
              }}
            >
              <span className="text-[9px] font-mono text-symposium-coral/90 leading-none">
                18m gap
              </span>
            </div>
          ))}

        {/* Bus markers (clamped slightly inside 0%..100% so end marker stays visible!) */}
        {buses.map((b, i) => (
          <div
            key={i}
            className="absolute inset-y-0 w-0.5 bg-symposium-amber z-10"
            style={{
              left: b === 60 ? "calc(100% - 2px)" : `${(b / 60) * 100}%`,
            }}
          />
        ))}

        {/* Random rider arrival dots — strictly classified by gap length! */}
        {activeRiders.map((t, idx) => {
          const isLatest = idx === activeRiders.length - 1;
          const info = getIntervalInfo(t, buses);
          const inLong = highlightLongGaps && info.gapLen > 10;
          return (
            <div
              key={idx}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all ${
                isLatest ? "w-2.5 h-2.5 ring-2 ring-white z-20" : "w-2 h-2 opacity-85 z-10"
              } ${
                highlightLongGaps
                  ? inLong
                    ? "bg-symposium-coral"
                    : "bg-symposium-emerald"
                  : "bg-symposium-teal"
              }`}
              style={{
                left: `${(t / 60) * 100}%`,
                top: highlightLongGaps ? "70%" : "52%",
              }}
              title={`Arrived at ${t.toFixed(1)}m · Inside ${info.gapLen}m gap · Wait ${info.wait.toFixed(1)}m`}
            />
          );
        })}
      </div>

      <div className="flex justify-between text-[9px] font-mono text-white/40 px-0.5">
        <span>0m</span>
        <span>20m</span>
        <span>40m</span>
        <span>60m</span>
      </div>
    </div>
  );

  return (
    <div className="w-full h-full flex flex-col justify-between p-3 sm:p-4 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
        <span className="text-[10px] font-mono uppercase tracking-wider text-white/75 leading-snug">
          {compact ? "6 Buses/Hr (10m Avg Gap)" : "Both routes run 6 buses/hr (0m–60m · 10m avg gap)"}
        </span>
        <span className="text-[10px] font-mono text-symposium-amber shrink-0">
          Gold bars = bus arrivals
        </span>
      </div>

      <div className="flex-1 min-h-0 flex flex-col justify-center gap-2.5">
        {renderRail(
          "Route 1 · Clockwork (10m, 10m, 10m…)",
          "Every gap is 10m → wait averages half a gap (5.0m)",
          clockworkBuses,
          "Avg Wait: 5.0m",
          "teal",
          false
        )}
        {renderRail(
          "Route 2 · Alternating (2m, 18m, 2m, 18m…)",
          `Random riders arriving: ${longGapHits} of ${activeRiders.length} land in 18m gaps`,
          irregularBuses,
          compact ? "8.2m wait!" : "Avg Wait: ??",
          "coral",
          true
        )}
      </div>

      {!compact && (
        <div className="mt-2 pt-1.5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-1.5 text-[10px] font-mono text-white/60">
          <span>
            Riders:{" "}
            <span className="text-symposium-teal">● 10m</span> ·{" "}
            <span className="text-symposium-emerald">● 2m</span> ·{" "}
            <span className="text-symposium-coral">● 18m gap</span>
          </span>
          <span className="text-white/70">Guess Route 2&apos;s wait in the quiz →</span>
        </div>
      )}
    </div>
  );
};

/**
 * 2. MAIN KP 1 (Interactive): Drop Random Riders Onto the 60-Min Bus Timeline.
 * Starts in intuitive Clockwork baseline (spread = 0 -> 10m / 10m -> 5.0m wait).
 * Displays live 1-line arithmetic bridge (P(short)×short/2 + P(long)×long/2 = exact wait) & time-axis ticks.
 */
export const InspectionTimelineLab: React.FC = () => {
  const [spread, setSpread] = useState<number>(0);
  const [seed, setSeed] = useState<number>(1);

  const stats = useMemo(() => calcScheduleStats(spread), [spread]);

  const buses = useMemo(() => {
    const s = stats.shortGap;
    return [0, s, 20, 20 + s, 40, 40 + s, 60];
  }, [stats.shortGap]);

  const riders = useMemo(() => {
    const list: { t: number; wait: number; inLong: boolean }[] = [];
    let state = (seed * 9301 + 49297) % 233280;
    for (let i = 0; i < 40; i++) {
      state = (state * 9301 + 49297) % 233280;
      const t = (state / 233280) * 59.9;
      const info = getIntervalInfo(t, buses);
      list.push({ t, wait: info.wait, inLong: info.gapLen > 10.01 });
    }
    return list;
  }, [seed, buses]);

  const simAvgWait = useMemo(
    () => riders.reduce((a, r) => a + r.wait, 0) / riders.length,
    [riders]
  );
  const simLongPct = useMemo(
    () => Math.round((riders.filter((r) => r.inLong).length / riders.length) * 100),
    [riders]
  );

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-3 select-none">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-teal">
            60-Minute Schedule Lab · Official Mean Locked at 10.0 min
          </div>
          <div className="text-[11px] text-white/65">
            {spread === 0
              ? "Clockwork baseline: all 6 gaps are 10m. Drag spread below to make gaps uneven!"
              : `Uneven gaps (${stats.shortGap}m & ${stats.longGap}m) while keeping 6 buses/hr (10.0m avg gap).`}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-symposium-teal text-symposium-obsidian hover:brightness-110 transition-all shrink-0"
        >
          <Users className="w-3.5 h-3.5" /> Drop 40 New Riders
        </button>
      </div>

      {/* Live 60-min Bar with 40 Riders + Time-Axis Ticks */}
      <div className="space-y-1.5" data-no-swipe="true">
        <div className="relative h-16 rounded-xl bg-[#070814] border border-white/15 overflow-hidden">
          {spread === 0 &&
            [0, 10, 20, 30, 40, 50].map((start) => (
              <div
                key={start}
                className="absolute inset-y-0 flex items-start justify-center pt-1 pointer-events-none"
                style={{
                  left: `${(start / 60) * 100}%`,
                  width: `${(10 / 60) * 100}%`,
                }}
              >
                <span className="text-[9px] font-mono text-white/35">10m</span>
              </div>
            ))}
          {spread > 0 &&
            [0, 20, 40].map((cycleStart) => {
              const longStart = cycleStart + stats.shortGap;
              const longEnd = cycleStart + 20;
              return (
                <div
                  key={cycleStart}
                  className="absolute inset-y-0 bg-symposium-coral/15 border-l border-symposium-coral/35 flex items-start justify-center pt-1"
                  style={{
                    left: `${(longStart / 60) * 100}%`,
                    width: `${((longEnd - longStart) / 60) * 100}%`,
                  }}
                >
                  <span className="text-[9px] font-mono text-symposium-coral/90 font-semibold">
                    {stats.longGap}m
                  </span>
                </div>
              );
            })}

          {buses.map((b, i) => (
            <div
              key={i}
              className="absolute inset-y-0 w-0.5 bg-symposium-amber z-10"
              style={{ left: b === 60 ? "calc(100% - 2px)" : `${(b / 60) * 100}%` }}
            />
          ))}

          {riders.map((r, i) => (
            <div
              key={i}
              className={`absolute w-2 h-2 rounded-full -translate-x-1/2 ${
                r.inLong ? "bg-symposium-coral" : "bg-symposium-teal"
              }`}
              style={{
                left: `${(r.t / 60) * 100}%`,
                top: `${42 + (i % 4) * 13}%`,
              }}
            />
          ))}
        </div>

        <div className="flex justify-between text-[9px] font-mono text-white/45 px-0.5">
          <span>0m</span>
          <span>20m</span>
          <span>40m</span>
          <span>60m</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono text-white/55">
          <span>
            <span className="text-symposium-amber">┃ Bus</span> ·{" "}
            <span className="text-symposium-teal">● {spread === 0 ? "10m gap" : "Short gap"}</span>
            {spread > 0 && <span className="text-symposium-coral"> · ● Long gap</span>}
          </span>
          <span className="text-white/75">
            Gap Spread: <strong>±{spread}m</strong> from 10m avg
          </span>
        </div>

        <div className="rounded-lg px-2.5 py-1.5 bg-white/[0.04] border border-white/10 text-[10.5px] font-mono text-white/80 text-center">
          {spread === 0 ? (
            <>All gaps are 10m → average wait is half a gap (10m ÷ 2) = <strong className="text-symposium-teal">5.00m</strong></>
          ) : (
            <>
              <span className="text-symposium-teal">
                {Math.round(stats.probShort * 100)}% × ({stats.shortGap}m÷2)
              </span>{" "}
              +{" "}
              <span className="text-symposium-coral">
                {Math.round(stats.probLong * 100)}% × ({stats.longGap}m÷2)
              </span>{" "}
              = <strong className="text-white">{stats.expectedWait.toFixed(2)}m</strong>
            </>
          )}
        </div>
      </div>

      {/* 3 Honest Telemetry Readouts */}
      <div className="grid grid-cols-3 gap-2 font-mono text-center">
        <div className="rounded-lg p-2 bg-white/[0.04] border border-white/10">
          <div className="text-[9px] text-white/50 uppercase">Official Avg Gap</div>
          <div className="text-sm font-bold text-white mt-0.5">10.0 min</div>
          <div className="text-[9px] text-white/45">Locked (6/hr)</div>
        </div>
        <div className="rounded-lg p-2 bg-white/[0.04] border border-white/10">
          <div className="text-[9px] text-white/50 uppercase">Caught in Long Gap</div>
          <div className="text-sm font-bold text-symposium-amber mt-0.5">
            {spread === 0 ? "—" : `${Math.round(stats.probLong * 100)}%`}
          </div>
          <div className="text-[9px] text-white/45">
            {spread === 0 ? "All gaps 10m" : `This drop: ${simLongPct}%`}
          </div>
        </div>
        <div
          className={`rounded-lg p-2 border ${
            spread >= 6
              ? "bg-symposium-coral/15 border-symposium-coral/45 text-symposium-coral"
              : "bg-symposium-teal/15 border-symposium-teal/45 text-symposium-teal"
          }`}
        >
          <div className="text-[9px] uppercase opacity-80">Exact Avg Wait</div>
          <div className="text-sm font-bold mt-0.5">{stats.expectedWait.toFixed(2)} min</div>
          <div className="text-[9px] opacity-75">40-rider drop: {simAvgWait.toFixed(1)}m</div>
        </div>
      </div>

      {/* Slider + Presets */}
      <div className="pt-2 border-t border-white/10 space-y-2" data-no-swipe="true">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="text-white/80">
            Short / Long Gaps: <strong className="text-symposium-teal">{stats.shortGap}m / {stats.longGap}m</strong>
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSpread(0)}
              className={`px-2 py-0.5 rounded-full text-[10px] border ${
                spread === 0
                  ? "bg-symposium-teal/20 border-symposium-teal text-symposium-teal font-semibold"
                  : "bg-white/5 border-white/15 text-white/65"
              }`}
            >
              10m / 10m Clockwork
            </button>
            <button
              type="button"
              onClick={() => setSpread(8)}
              className={`px-2 py-0.5 rounded-full text-[10px] border ${
                spread === 8
                  ? "bg-symposium-coral/20 border-symposium-coral text-symposium-coral font-semibold"
                  : "bg-white/5 border-white/15 text-white/65"
              }`}
            >
              2m / 18m Alternating ★
            </button>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={9}
          step={1}
          value={spread}
          aria-label="Bus schedule gap spread in minutes"
          onChange={(e) => setSpread(Number(e.target.value))}
          className="symposium-slider w-full"
        />
      </div>
    </div>
  );
};

/**
 * 3. MAIN KP 2 (Interactive): Genuine 4-Domain Participant-vs-Brochure Calculator.
 * Includes a real live slider in every domain + exact 1-line weighted arithmetic!
 */
export const InspectionDomainsLab: React.FC = () => {
  const [domain, setDomain] = useState<"classes" | "flights" | "hospital" | "families">("classes");
  const [bigLecture, setBigLecture] = useState<number>(200);
  const [packedLoad, setPackedLoad] = useState<number>(90);
  const [longStay, setLongStay] = useState<number>(21);
  const [bigFamily, setBigFamily] = useState<number>(6);

  const computed = useMemo(() => {
    if (domain === "classes") {
      // Fixed 0..190 scale so dragging UP makes BOTH bars grow honestly!
      const small = 13;
      const total = bigLecture + 9 * small;
      const official = total / 10;
      const experienced = (bigLecture * bigLecture + 9 * small * small) / total;
      const shareInBig = Math.round((bigLecture / total) * 100);
      const isEqual = bigLecture <= small;
      return {
        setup: `10 classes: one ${bigLecture}-seat class + nine 13-student seminars (${total} total students).`,
        officialLabel: "Brochure Avg Class Size",
        officialVal: `${official.toFixed(1)} students`,
        officialPct: Math.min(100, (official / 190) * 100),
        experiencedLabel: "Avg Student's Class Size",
        experiencedVal: `${experienced.toFixed(1)} students`,
        experiencedPct: Math.min(100, (experienced / 190) * 100),
        formula: `(${bigLecture} students × ${bigLecture} + ${9 * small} students × ${small}) ÷ ${total} = ${experienced.toFixed(1)}`,
        why: isEqual
          ? "When every class has 13 students, zero spread exists—so brochure and lived class size match identically (13.0)!"
          : `${shareInBig}% of all students sit inside that ${bigLecture}-seat class—making lived class size ${(experienced / official).toFixed(1)}× the brochure average!`,
        sliderLabel: "Largest Lecture Size",
        sliderVal: `${bigLecture} students`,
        min: 13,
        max: 260,
        step: 1,
        value: bigLecture,
        onChange: setBigLecture,
      };
    }
    if (domain === "flights") {
      // Fixed 0..100% scale: 2 quiet (15% full) + 3 busy (packedLoad% full)
      const emptyLoad = 15;
      const totalPax = 2 * emptyLoad + 3 * packedLoad;
      const official = totalPax / 5;
      const experienced = (2 * emptyLoad * emptyLoad + 3 * packedLoad * packedLoad) / totalPax;
      const sharePacked = Math.round(((3 * packedLoad) / totalPax) * 100);
      const isEqual = packedLoad === emptyLoad;
      return {
        setup: `5 flights (100 seats each): two at ${emptyLoad}% full + three at ${packedLoad}% full (${totalPax} passengers total).`,
        officialLabel: "Airline Avg Seat Occupancy",
        officialVal: `${official.toFixed(1)}% full`,
        officialPct: official,
        experiencedLabel: "Avg Passenger's Flight",
        experiencedVal: `${experienced.toFixed(1)}% full`,
        experiencedPct: experienced,
        formula: `(${2 * emptyLoad} flyers × ${emptyLoad}% + ${3 * packedLoad} flyers × ${packedLoad}%) ÷ ${totalPax} = ${experienced.toFixed(1)}%`,
        why: isEqual
          ? "When all 5 flights have the exact same 15% occupancy, airline average and passenger experience match (15.0%)!"
          : `${sharePacked}% of all passengers fly on the fuller planes—hardly anyone is aboard the quiet flights to enjoy the empty seats.`,
        sliderLabel: "Three Fuller Flights",
        sliderVal: `${packedLoad}% full`,
        min: 15,
        max: 100,
        step: 5,
        value: packedLoad,
        onChange: setPackedLoad,
      };
    }
    if (domain === "hospital") {
      // Fixed 0..24d scale so dragging UP grows BOTH bars honestly!
      const totalDays = 9 * 1 + longStay;
      const official = totalDays / 10;
      const experienced = (9 * 1 * 1 + longStay * longStay) / totalDays;
      const shareBed = Math.round((longStay / totalDays) * 100);
      const isEqual = longStay === 1;
      return {
        setup: `10 hospital admissions: nine 1-day visits + one ${longStay}-day stay (${totalDays} total bed-days).`,
        officialLabel: "Avg Admission Length",
        officialVal: `${official.toFixed(1)} ${official === 1 ? "day" : "days"}`,
        officialPct: Math.min(100, (official / 24) * 100),
        experiencedLabel: "Avg Total Stay of Patients in Beds Today",
        experiencedVal: `${experienced.toFixed(1)} ${experienced === 1 ? "day" : "days"}`,
        experiencedPct: Math.min(100, (experienced / 24) * 100),
        formula: `(9 bed-days × 1d + ${longStay} bed-days × ${longStay}d) ÷ ${totalDays} = ${experienced.toFixed(1)}d`,
        why: isEqual
          ? "When every visit lasts 1 day, admission average and today's bed snapshot match identically (1.0 day)."
          : `In a ward with nine 1-day visits per ${longStay}-day stay, ${shareBed}% of occupied beds on any random day hold long ${longStay}-day recovery patients.`,
        sliderLabel: "Longest Recovery Stay",
        sliderVal: `${longStay} ${longStay === 1 ? "day" : "days"}`,
        min: 1,
        max: 30,
        step: 1,
        value: longStay,
        onChange: setLongStay,
      };
    }
    // Families: Fixed 0..6 scale so dragging UP grows BOTH bars honestly!
    const totalKids = 4 * 1 + bigFamily;
    const official = totalKids / 5;
    const experienced = (4 * 1 * 1 + bigFamily * bigFamily) / totalKids;
    const isEqual = bigFamily === 1;
    return {
      setup: isEqual
        ? `5 families: all five have 1 child (${totalKids} children total).`
        : `5 families: four 1-child families + one ${bigFamily}-child family (${totalKids} children total).`,
      officialLabel: "Census Avg Kids / Family",
      officialVal: `${official.toFixed(1)} ${official === 1 ? "kid" : "kids"}`,
      officialPct: Math.min(100, (official / 6) * 100),
      experiencedLabel: "Avg Child's Family Size",
      experiencedVal: `${experienced.toFixed(1)} ${experienced === 1 ? "kid" : "kids"}`,
      experiencedPct: Math.min(100, (experienced / 6) * 100),
      formula: `(4 kids × 1 + ${bigFamily} kids × ${bigFamily}) ÷ ${totalKids} = ${experienced.toFixed(1)}`,
      why: isEqual
        ? "When every family has 1 child, census average and a child's lived family size are identical (1.0 kid)."
        : `A ${bigFamily}-child family sends ${bigFamily}× as many children into a school survey as a 1-child family does.`,
      sliderLabel: "Fifth Family Size",
      sliderVal: `${bigFamily} ${bigFamily === 1 ? "kid" : "kids"}`,
      min: 1,
      max: 8,
      step: 1,
      value: bigFamily,
      onChange: setBigFamily,
    };
  }, [domain, bigLecture, packedLoad, longStay, bigFamily]);

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2.5 select-none">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-amber">
          Participant vs. Brochure Calculator · Four Real-World Illusions
        </div>
        <div className="text-[11px] text-white/65">
          Pick a domain and slide the outlier size to see lived experience pull away from the brochure average.
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["classes", "College Classes"],
            ["flights", "Airlines"],
            ["hospital", "Hospital Beds"],
            ["families", "Family Size"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setDomain(key)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-mono border transition-colors ${
              domain === key
                ? "bg-symposium-amber/20 border-symposium-amber text-symposium-amber font-semibold"
                : "bg-white/5 border-white/10 text-white/65 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-xl p-3 bg-white/[0.04] border border-white/10 space-y-2.5 my-auto">
        <div className="text-xs text-white/85 font-medium leading-snug">{computed.setup}</div>

        <div className="space-y-2 font-mono text-xs">
          <div>
            <div className="flex justify-between gap-2 mb-1">
              <span className="text-symposium-teal">{computed.officialLabel}</span>
              <span className="text-symposium-teal font-bold shrink-0">{computed.officialVal}</span>
            </div>
            <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-symposium-teal rounded-full transition-all duration-200"
                style={{ width: `${computed.officialPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between gap-2 mb-1">
              <span className="text-symposium-coral">{computed.experiencedLabel}</span>
              <span className="text-symposium-coral font-bold shrink-0">{computed.experiencedVal}</span>
            </div>
            <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-symposium-coral rounded-full transition-all duration-200"
                style={{ width: `${computed.experiencedPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="rounded-md px-2 py-1 bg-symposium-obsidian/65 border border-white/10 text-[10px] font-mono text-white/75">
          Math: {computed.formula}
        </div>

        <p className="text-[11px] text-white/75 leading-relaxed">{computed.why}</p>
      </div>

      {/* Live interactive slider for the active domain */}
      <div className="pt-2 border-t border-white/10 space-y-1" data-no-swipe="true">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-white/75">{computed.sliderLabel}</span>
          <strong className="text-symposium-amber">{computed.sliderVal}</strong>
        </div>
        <input
          type="range"
          min={computed.min}
          max={computed.max}
          step={computed.step}
          value={computed.value}
          aria-label={computed.sliderLabel}
          onChange={(e) => computed.onChange(Number(e.target.value))}
          className="symposium-slider w-full"
        />
      </div>
    </div>
  );
};

/**
 * 4. MAIN KP 3: The Variance Tax Curve: E[Wait] = (10m / 2) * (1 + CV^2).
 * Fixed: plots 2m/18m landmark (CV=0.8 -> 8.2m), places Clockwork label below curve (zero collision),
 * uses plain-English axis title & crisp mobile-legible font sizes (10.5-11px).
 */
export const InspectionVarianceCurve: React.FC = () => {
  const W = 420;
  const H = 240;
  const padL = 48;
  const padR = 22;
  const padT = 22;
  const padB = 40;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = (cv: number) => padL + (cv / 2) * plotW;
  const toY = (waitMin: number) => padT + plotH - (waitMin / 26) * plotH;

  const curvePath = Array.from({ length: 41 }, (_, i) => {
    const cv = i * 0.05;
    const wait = 5 * (1 + cv * cv);
    return `${i === 0 ? "M" : "L"} ${toX(cv).toFixed(1)} ${toY(wait).toFixed(1)}`;
  }).join(" ");

  // Strictly monotonic Y label order: 5.0m (bottom) -> 8.2m (below 10m line) -> 10.0m (above 10m line) -> 16.3m (top)
  const landmarks = [
    { cv: 0, wait: 5, label: "Clockwork (5.0m)", color: "#34D399", dx: 6, dy: 16, anchor: "start" as const },
    { cv: 0.8, wait: 8.2, label: "2m/18m (8.2m)", color: "#44CFCB", dx: 8, dy: 16, anchor: "start" as const },
    { cv: 1.0, wait: 10, label: "Random (10.0m)", color: "#E9A16B", dx: -8, dy: -10, anchor: "end" as const },
    { cv: 1.5, wait: 16.25, label: "Severe Bunching (16.3m)", color: "#F97B5C", dx: -10, dy: -10, anchor: "end" as const },
  ];

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2 select-none">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-teal">
          The Variance Tax · Wait = 5m × (1 + Spread Ratio²)
        </div>
        <div className="text-[11px] text-white/65">
          Clockwork wait is 5m (10m÷2), yet lived wait climbs with the square of Spread Ratio (CV = typical spread ÷ avg gap).
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1 min-h-[185px]">
        {[0, 5, 10, 15, 20, 25].map((m) => (
          <g key={m}>
            <line
              x1={padL}
              y1={toY(m)}
              x2={W - padR}
              y2={toY(m)}
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="3 3"
            />
            <text
              x={padL - 8}
              y={toY(m) + 3.5}
              textAnchor="end"
              fill="rgba(255,255,255,0.6)"
              fontSize="10.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {m}m
            </text>
          </g>
        ))}

        {[0, 0.5, 1.0, 1.5, 2.0].map((cv) => (
          <text
            key={cv}
            x={toX(cv)}
            y={H - padB + 16}
            textAnchor="middle"
            fill="rgba(255,255,255,0.6)"
            fontSize="10.5"
            fontFamily="JetBrains Mono, monospace"
          >
            {cv.toFixed(1)}
          </text>
        ))}

        <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="rgba(255,255,255,0.28)" />
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="rgba(255,255,255,0.28)" />

        {/* Dashed Official 10m Mean Gap Reference */}
        <line
          x1={padL}
          y1={toY(10)}
          x2={W - padR}
          y2={toY(10)}
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="1.4"
          strokeDasharray="5 4"
        />
        <text
          x={W - padR - 4}
          y={toY(10) - 6}
          textAnchor="end"
          fill="rgba(255,255,255,0.65)"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          10m Avg Bus Gap
        </text>

        <path d={curvePath} fill="none" stroke="#F97B5C" strokeWidth="2.8" />

        {landmarks.map((lm) => (
          <g key={lm.label}>
            <circle cx={toX(lm.cv)} cy={toY(lm.wait)} r="4.5" fill={lm.color} stroke="#0C0B1A" strokeWidth="1.5" />
            <text
              x={toX(lm.cv) + lm.dx}
              y={toY(lm.wait) + lm.dy}
              textAnchor={lm.anchor}
              fill={lm.color}
              fontSize="10"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              {lm.label}
            </text>
          </g>
        ))}

        <text
          x={padL + plotW / 2}
          y={H - 5}
          textAnchor="middle"
          fill="rgba(255,255,255,0.7)"
          fontSize="10.5"
          fontFamily="JetBrains Mono, monospace"
        >
          Spread Ratio CV (0 = Clockwork, 1 = Random)
        </text>
        <text
          x={13}
          y={padT + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 13 ${padT + plotH / 2})`}
          fill="rgba(255,255,255,0.7)"
          fontSize="10.5"
          fontFamily="JetBrains Mono, monospace"
        >
          Avg Wait (min)
        </text>
      </svg>
    </div>
  );
};

/**
 * 5. FULL SEC 1 (Interactive): You've Already Waited W Minutes — How Much Longer?
 * Starts on intuitive Clockwork baseline, draws ALL 3 curves live in SVG so the upward spike
 * at 4m (10.4m -> 12.0m) on Bunched is unmistakable, displays exact 75%/25% mix, and fixes
 * delta color thresholds and 3-way copy (waited < 4, === 4, > 4)!
 */
export const InspectionRemainingWaitLab: React.FC = () => {
  const [regime, setRegime] = useState<"clockwork" | "poisson" | "bunched">("clockwork");
  const [waited, setWaited] = useState<number>(0);

  const computeRemaining = (reg: typeof regime, w: number): number => {
    if (reg === "clockwork") return Math.max(0, (10 - w) / 2);
    if (reg === "poisson") return 10.0;
    // Mix: 75% exact 4m gaps + 25% exact 28m gaps -> Mean = 0.75*4 + 0.25*28 = 10.0m!
    const wShort = 0.75 * Math.max(0, 4 - w);
    const wLong = 0.25 * Math.max(0, 28 - w);
    const totalW = wShort + wLong;
    if (totalW <= 0) return 0;
    const remShort = Math.max(0, 4 - w) / 2;
    const remLong = Math.max(0, 28 - w) / 2;
    return (wShort * remShort + wLong * remLong) / totalW;
  };

  const atArrival = computeRemaining(regime, 0);
  const nowRemaining = computeRemaining(regime, waited);
  const delta = nowRemaining - atArrival;

  // Compact SVG plotting Expected Remaining Wait vs Waited Minutes (0..10m)
  // Uniform Y ticks [0, 4, 8, 12, 16], rotated Y-axis title, direct right-edge labels for all 3 curves!
  const W = 410;
  const H = 152;
  const padL = 44;
  const padR = 66;
  const padT = 14;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const toX = (w: number) => padL + (w / 10) * plotW;
  const toY = (m: number) => padT + plotH - (m / 16) * plotH;

  const buildCurve = (reg: typeof regime) =>
    Array.from({ length: 41 }, (_, i) => {
      const w = i * 0.25;
      return `${i === 0 ? "M" : "L"} ${toX(w).toFixed(1)} ${toY(computeRemaining(reg, w)).toFixed(1)}`;
    }).join(" ");

  const activeColor =
    regime === "clockwork" ? "#34D399" : regime === "poisson" ? "#E9A16B" : "#F97B5C";

  const tabActiveClasses: Record<typeof regime, string> = {
    clockwork: "bg-symposium-emerald/20 border-symposium-emerald text-symposium-emerald font-semibold",
    poisson: "bg-symposium-amber/20 border-symposium-amber text-symposium-amber font-semibold",
    bunched: "bg-symposium-coral/20 border-symposium-coral text-symposium-coral font-semibold",
  };

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-2.5 select-none">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-teal">
            Waiting-Time Paradox · Updated Wait After Waiting
          </div>
          <div className="text-[11px] text-white/65">
            All 3 schedules average 10 min/bus. Switch schedules and slide minutes already waited.
          </div>
        </div>
        <Bus className="w-4 h-4 text-symposium-amber shrink-0" />
      </div>

      {/* Regime Tabs synced to curve colors */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["clockwork", "1. Clockwork (10m)"],
            ["poisson", "2. Pure Random"],
            ["bunched", "3. Bunched (75% 4m / 25% 28m ★)"],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setRegime(k)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-mono border transition-colors ${
              regime === k
                ? tabActiveClasses[k]
                : "bg-white/5 border-white/10 text-white/65 hover:text-white"
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {/* Exact schedule formula note */}
      <div className="text-[10px] font-mono text-white/60">
        {regime === "clockwork"
          ? "Schedule: 100% exact 10m gaps (Avg = 10.0m, CV = 0.0)"
          : regime === "poisson"
          ? "Schedule: buses arrive at completely random moments with no schedule (Avg = 10.0m, CV = 1.0)"
          : "Schedule: 75% quick 4m gaps (30% of clock time) + 25% 28m gaps (70% of clock time) → 10.0m avg, CV = 1.04"}
      </div>

      {/* Live 3-Curve SVG with uniform ticks, Y-axis label, and direct curve labels */}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[142px]">
        {[0, 4, 8, 12, 16].map((v) => (
          <g key={v}>
            <line x1={padL} y1={toY(v)} x2={W - padR} y2={toY(v)} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
            <text x={padL - 6} y={toY(v) + 3.5} textAnchor="end" fill="rgba(255,255,255,0.6)" fontSize="10" fontFamily="JetBrains Mono, monospace">
              {v}m
            </text>
          </g>
        ))}
        {[0, 2, 4, 6, 8, 10].map((w) => (
          <text key={w} x={toX(w)} y={H - padB + 14} textAnchor="middle" fill="rgba(255,255,255,0.6)" fontSize="10" fontFamily="JetBrains Mono, monospace">
            {w}m
          </text>
        ))}
        <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="rgba(255,255,255,0.28)" />
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="rgba(255,255,255,0.28)" />

        {(["clockwork", "poisson", "bunched"] as const).map((r) => (
          <path
            key={r}
            d={buildCurve(r)}
            fill="none"
            stroke={r === regime ? activeColor : "rgba(255,255,255,0.24)"}
            strokeWidth={r === regime ? 2.6 : 1.2}
            strokeDasharray={r === regime ? undefined : "4 3"}
          />
        ))}

        {/* Direct right-edge curve labels so ghost curves are never mysteries */}
        <text x={W - padR + 5} y={toY(10) - 2} fill={regime === "poisson" ? "#E9A16B" : "rgba(255,255,255,0.45)"} fontSize="10" fontWeight={regime === "poisson" ? "700" : "400"} fontFamily="JetBrains Mono, monospace">
          Random
        </text>
        <text x={W - padR + 5} y={toY(8.6) + 5} fill={regime === "bunched" ? "#F97B5C" : "rgba(255,255,255,0.45)"} fontSize="10" fontWeight={regime === "bunched" ? "700" : "400"} fontFamily="JetBrains Mono, monospace">
          Bunched
        </text>
        <text x={W - padR + 5} y={toY(0.5)} fill={regime === "clockwork" ? "#34D399" : "rgba(255,255,255,0.45)"} fontSize="10" fontWeight={regime === "clockwork" ? "700" : "400"} fontFamily="JetBrains Mono, monospace">
          Clockwork
        </text>

        {regime === "bunched" && (
          <text x={toX(4)} y={toY(12) - 9} textAnchor="middle" fill="#F97B5C" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            Peak 12.0m!
          </text>
        )}

        {/* Drop-line starts AT the active dot so it never slices through Peak 12.0m! */}
        <line x1={toX(waited)} y1={toY(nowRemaining)} x2={toX(waited)} y2={H - padB} stroke="rgba(255,255,255,0.28)" strokeDasharray="2 2" />
        <circle cx={toX(waited)} cy={toY(nowRemaining)} r="4.8" fill={activeColor} stroke="#0C0B1A" strokeWidth="1.5" />

        <text x={padL + plotW / 2} y={H - 2} textAnchor="middle" fill="rgba(255,255,255,0.65)" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Minutes Already Waited
        </text>
        <text x={11} y={padT + plotH / 2} textAnchor="middle" transform={`rotate(-90 11 ${padT + plotH / 2})`} fill="rgba(255,255,255,0.65)" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Avg Left
        </text>
      </svg>

      {/* Honest Readout + Clean Boundary Copy */}
      <div className="rounded-xl p-3 bg-white/[0.04] border border-white/10 space-y-2 font-mono">
        <div className="grid grid-cols-2 gap-2.5 text-center">
          <div className="rounded-lg p-2 bg-symposium-obsidian/60 border border-white/10">
            <div className="text-[9.5px] text-white/50 uppercase">Expected Wait at 0m</div>
            <div className="text-base font-bold text-white mt-0.5">{atArrival.toFixed(1)} min</div>
          </div>
          <div
            className={`rounded-lg p-2 border ${
              delta > 0.05
                ? "bg-symposium-coral/15 border-symposium-coral/50 text-symposium-coral"
                : Math.abs(delta) <= 0.05
                ? "bg-symposium-amber/15 border-symposium-amber/50 text-symposium-amber"
                : "bg-symposium-emerald/15 border-symposium-emerald/50 text-symposium-emerald"
            }`}
          >
            <div className="text-[9.5px] uppercase opacity-80">Still Left After {waited}m</div>
            <div className="text-base font-bold mt-0.5">{nowRemaining.toFixed(1)} min</div>
          </div>
        </div>

        <p className="text-[11px] font-sans text-white/80 leading-relaxed">
          {regime === "clockwork"
            ? waited === 0
              ? "Without checking the timetable, the bus is anywhere from 0 to 10m away—averaging 5.0m."
              : waited >= 10
              ? "After 10 minutes on an exact 10-minute clockwork schedule, the bus arrives right now (0.0m left)!"
              : `Surviving ${waited}m narrows the bus to somewhere between 0 and ${10 - waited}m away—averaging ${nowRemaining.toFixed(1)}m (each waited minute trims half a minute of uncertainty).`
            : regime === "poisson"
            ? waited === 0
              ? "Under pure random arrivals, a bus is equally likely at any moment—so your expected wait starts at 10.0m. Drag the slider to see it refuse to budge!"
              : `Under pure random arrivals, past waiting buys ZERO progress: even after ${waited}m elapsed, your expected remaining wait stays stuck at 10.0m.`
            : waited === 0
            ? "30% of clock time sits in 4m gaps (2m avg wait) and 70% in 28m holes (14m avg wait): 30%×2m + 70%×14m = 10.4m at arrival. Drag to 4m!"
            : waited < 4
            ? `At ${waited}m waited, surviving without a bus makes a 28m hole increasingly likely—pushing expected remaining wait UP from 10.4m to ${nowRemaining.toFixed(1)}m!`
            : waited === 4
            ? "Passing 4 minutes rules out EVERY quick 4m gap—confirming you're inside a 28m hole with 0–24m left (24 ÷ 2 = 12.0m!), +1.6m WORSE than when you walked up!"
            : delta > 0.05
            ? `Confirmed inside a 28m hole (which peaked at 12.0m left at 4m). After ${waited}m, ${nowRemaining.toFixed(1)}m still remain—STILL longer than the 10.4m you faced at arrival!`
            : waited === 8
            ? "Confirmed inside the 28m hole (peaked at 12.0m left at 4m). Only now, at the 8m mark, does your remaining wait (10.0m) finally dip below your initial 10.4m!"
            : `Confirmed inside the 28m hole (which took 8m just to fall back below your initial 10.4m wait). At ${waited}m elapsed, ${nowRemaining.toFixed(1)}m still remain.`}
        </p>
      </div>

      {/* Slider */}
      <div className="pt-1.5 border-t border-white/10 space-y-1">
        <div className="flex flex-wrap justify-between gap-1 text-xs font-mono">
          <span className="text-white/80">
            Minutes Already Waited: <strong className="text-symposium-amber">{waited} min</strong>
          </span>
          <span className="text-[10px] text-white/55">Try 0m → 4m → 8m on Bunched</span>
        </div>
        <input
          type="range"
          min={0}
          max={10}
          step={1}
          value={waited}
          aria-label="Minutes already waited at the bus stop"
          onChange={(e) => setWaited(Number(e.target.value))}
          className="symposium-slider w-full"
        />
      </div>
    </div>
  );
};

/**
 * 6. FULL SEC 2: Why Cutting Variance Beats Adding Fleet Capacity.
 */
export const InspectionReliabilityVisual: React.FC = () => {
  const options = [
    {
      name: "Status Quo (Random Arrivals, 6 buses/hr, CV = 1.0)",
      wait: 10.0,
      cost: "$0 / yr",
      note: "Formula: (10m÷2) × (1 + 1.0²) = 10.0m — random spread doubles lived wait",
      color: "#F97B5C",
    },
    {
      name: "Buy 50% More Buses (Still Random, 9/hr = 6.7m avg gap, CV = 1.0)",
      wait: 6.7,
      cost: "+50% fleet cost",
      note: "Formula: (6.7m÷2) × (1 + 1.0²) = 6.7m — irregularity still doubles wait vs even spacing",
      color: "#E9A16B",
    },
    {
      name: "Even-Spacing Control (Same 6 buses/hr, CV = 0.25)",
      wait: 5.3,
      cost: "Software + spacing",
      note: "Formula: (10m÷2) × (1 + 0.25²) = 5.3m — beats buying 50% more vehicles!",
      color: "#34D399",
    },
  ];

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 gap-3 select-none">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-symposium-emerald">
          Operations Leverage · Consistency Beats Raw Frequency
        </div>
        <div className="text-[11px] text-white/65">
          Holding early buses briefly so gaps stay even cuts rider wait more than buying 50% more vehicles.
        </div>
      </div>

      <div className="space-y-3 my-auto font-mono">
        {options.map((opt) => (
          <div key={opt.name} className="rounded-xl p-3 bg-white/[0.04] border border-white/10 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-sans font-semibold text-white">{opt.name}</span>
              <span className="text-[10px] text-white/55 shrink-0">{opt.cost}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${(opt.wait / 10) * 100}%`, background: opt.color }}
                />
              </div>
              <span className="w-16 text-right text-xs font-bold" style={{ color: opt.color }}>
                {opt.wait.toFixed(1)} min
              </span>
            </div>
            <div className="text-[10px] font-sans text-white/60">{opt.note}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
