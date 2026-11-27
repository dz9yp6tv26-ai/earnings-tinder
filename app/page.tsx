"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

interface Scenario {
  id: number;
  round: string;
  companyName: string;
  sector: "NON-FINANCIAL" | "FINANCIAL";
  sectorBadge: string;
  emoji: string;
  tagline: string;
  niPrev: string;
  niCurr: string;
  niDelta: string;
  niSign: "+" | "-";
  ociItemName: string;
  ociSubLabel: string;
  ociDelta: string;
  ociSign: "+" | "-";
  ciPrev: string;
  ciCurr: string;
  ciDelta: string;
  ciSign: "+" | "-";
  question: string;
  correctAction: "BUY" | "PASS";
  stockReturn: number;
  verdictTitle: string;
  explanation: string;
  paperInsight: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: 1,
    round: "ROUND 1 / 4",
    companyName: "K-글로벌 자동차 부품",
    sector: "NON-FINANCIAL",
    sectorBadge: "🏭 비금융 · 자동차 제조업",
    emoji: "🚗",
    tagline: "본업 순이익은 줄었는데 환율 급등으로 포괄이익만 흑자 전환?",
    niPrev: "2,000억",
    niCurr: "1,200억",
    niDelta: "-800억 원",
    niSign: "-",
    ociItemName: "해외사업환산이익",
    ociSubLabel: "Foreign Currency Translation",
    ociDelta: "+3,200억 원",
    ociSign: "+",
    ciPrev: "2,000억",
    ciCurr: "4,400억",
    ciDelta: "+2,400억 원",
    ciSign: "+",
    question: "포괄이익(CI)이 전년 대비 +2,400억 원이나 늘었습니다! 매수할까요?",
    correctAction: "PASS",
    stockReturn: -11,
    verdictTitle: "패스 정답! 환율 거품(Noise)을 피했습니다!",
    explanation:
      "비금융 제조업에서 환율 변동으로 발생한 해외사업환산이익(+3,200억)은 일시적 노이즈입니다. 시장은 본업 순이익 감소(-800억)에 반응해 주가가 하락했습니다.",
    paperInsight:
      "Dhaliwal et al. (1999): 외화환산조정(Foreign Currency Translation)은 주가수익률 설명력을 오히려 떨어뜨리는 대표적인 노이즈 항목입니다.",
  },
  {
    id: 2,
    round: "ROUND 2 / 4",
    companyName: "대한 중공업 & 에너지",
    sector: "NON-FINANCIAL",
    sectorBadge: "⚡ 비금융 · 중공업",
    emoji: "🏗️",
    tagline: "공장은 풀가동 중인데 연금 부채 평가손실 때문에 포괄이익 급감!",
    niPrev: "2,500억",
    niCurr: "4,000억",
    niDelta: "+1,500억 원",
    niSign: "+",
    ociItemName: "최소연금부채조정",
    ociSubLabel: "Minimum Pension Liability",
    ociDelta: "-2,800억 원",
    ociSign: "-",
    ciPrev: "2,500억",
    ciCurr: "1,200억",
    ciDelta: "-1,300억 원",
    ciSign: "-",
    question: "포괄이익(CI)이 -1,300억 원 감소했습니다! 위험하니 패스할까요?",
    correctAction: "BUY",
    stockReturn: +18,
    verdictTitle: "매수 정답! 본업 순이익(+1,500억)이 진짜 신호(Signal)!",
    explanation:
      "장기 연금부채의 회계상 평가손실(-2,800억)로 포괄이익이 줄어 보였을 뿐, 실제 현금을 창출한 당기순이익 증가(+1,500억)를 보고 주가는 상승했습니다.",
    paperInsight:
      "Dhaliwal et al. (1999): 연금부채조정 역시 단기 주가 수익률과 무관한 노이즈로 작용하여 포괄이익의 예측력을 훼손합니다.",
  },
  {
    id: 3,
    round: "ROUND 3 / 4 · 하이라이트",
    companyName: "우리금융 & 투자증권",
    sector: "FINANCIAL",
    sectorBadge: "🏦 금융업 · Financial Sector",
    emoji: "💰",
    tagline: "이자이익은 소폭 줄었지만 보유 채권·주식 평가이익이 폭발했다!",
    niPrev: "3,000억",
    niCurr: "2,600억",
    niDelta: "-400억 원",
    niSign: "-",
    ociItemName: "매도가능증권 미실현이익",
    ociSubLabel: "Marketable Securities",
    ociDelta: "+4,900억 원",
    ociSign: "+",
    ciPrev: "3,000억",
    ciCurr: "7,500억",
    ciDelta: "+4,500억 원",
    ciSign: "+",
    question: "이번엔 금융회사입니다! 순이익은 -400억이지만 포괄이익이 +4,500억 급증! 매수할까요?",
    correctAction: "BUY",
    stockReturn: +23,
    verdictTitle: "매수 정답! 금융업의 유가증권 손익은 진짜 찐(Signal)!",
    explanation:
      "금융회사는 금융자산 운용 자체가 본업입니다. 유가증권 미실현이익(+4,900억)은 기업가치에 즉각 반영되므로 순이익 소폭 감소를 덮고 주가가 급등했습니다!",
    paperInsight:
      "핵심 반전 결론: 전체 표본에서는 CI가 NI보다 열등하지만, 오직 '금융업의 유가증권 미실현손익'만은 강한 가치관련성을 가집니다.",
  },
  {
    id: 4,
    round: "ROUND 4 / 4 · 파이널",
    companyName: "넥스트 클라우드 IT",
    sector: "NON-FINANCIAL",
    sectorBadge: "💻 비금융 · IT 소프트웨어",
    emoji: "🤖",
    tagline: "본업 영업이익이 크게 꺾인 가운데 기타포괄손익만 소폭 플러스",
    niPrev: "1,800억",
    niCurr: "600억",
    niDelta: "-1,200억 원",
    niSign: "-",
    ociItemName: "유가증권·환산 소폭반등",
    ociSubLabel: "Mixed OCI Items",
    ociDelta: "+300억 원",
    ociSign: "+",
    ciPrev: "1,800억",
    ciCurr: "900억",
    ciDelta: "-900억 원",
    ciSign: "-",
    question: "OCI가 +300억 방어해 주긴 했지만 순이익·포괄이익 모두 감소세! 매수할까요?",
    correctAction: "PASS",
    stockReturn: -15,
    verdictTitle: "패스 정답! 비금융 IT 기업의 OCI는 방어막이 못 됩니다!",
    explanation:
      "비금융 기업에서 발생한 +300억 원의 OCI는 가치관련성이 인정되지 않으며, 핵심 지표인 당기순이익 급감(-1,200억)으로 주가는 크게 하락했습니다.",
    paperInsight:
      "최종 결론: 비금융업에서는 OCI가 어떤 방향이든 당기순이익(NI)이 압도적인 성과 측정치입니다.",
  },
];

interface VoteRecord {
  id: string;
  round_id: number;
  choice: "BUY" | "PASS";
  voter_id: string | null;
}

// ==========================================
// 1. 발표자(Host) 전용 4개 라운드 동시 실시간 집계판 + QR 모달
// ==========================================
function HostDashboard() {
  const [votes, setVotes] = useState<VoteRecord[]>([]);
  const [revealedMap, setRevealedMap] = useState<Record<number, boolean>>({});
  const [isResetting, setIsResetting] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const [audienceUrl, setAudienceUrl] = useState("");
  const [copied, setCopied] = useState(false);

  // 현재 접속한 사이트의 기본 URL(청중 접속용 주소) 자동 감지
  useEffect(() => {
    if (typeof window !== "undefined") {
      setAudienceUrl(window.location.origin);
    }
  }, []);

  const fetchVotes = useCallback(async () => {
    if (!supabaseUrl || !supabaseAnonKey) {
      setDbError("환경변수(NEXT_PUBLIC_SUPABASE_URL / ANON_KEY)가 설정되지 않았습니다.");
      return;
    }

    const { data, error } = await supabase
      .from("earnings_votes")
      .select("id, round_id, choice, voter_id");

    if (error) {
      setDbError(`DB 조회 오류: ${error.message}`);
    } else if (data) {
      setDbError(null);
      setVotes(data as VoteRecord[]);
    }
  }, []);

  useEffect(() => {
    fetchVotes();

    const channel = supabase
      .channel("realtime-earnings-votes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "earnings_votes" },
        () => {
          fetchVotes();
        }
      )
      .subscribe();

    const intervalId = setInterval(() => {
      fetchVotes();
    }, 1500);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(intervalId);
    };
  }, [fetchVotes]);

  const handleResetVotes = async () => {
    if (!confirm("모든 청중의 투표 데이터를 초기화할까요?")) return;
    setIsResetting(true);
    const { error } = await supabase.from("earnings_votes").delete().neq("round_id", 0);
    if (error) {
      alert(`초기화 실패: ${error.message}`);
    } else {
      setVotes([]);
      setRevealedMap({});
    }
    setIsResetting(false);
  };

  const toggleReveal = (id: number) => {
    setRevealedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allRevealed = SCENARIOS.every((s) => revealedMap[s.id]);
  const handleToggleAll = () => {
    if (allRevealed) {
      setRevealedMap({});
    } else {
      const next: Record<number, boolean> = {};
      SCENARIOS.forEach((s) => {
        next[s.id] = true;
      });
      setRevealedMap(next);
    }
  };

  const handleCopyUrl = () => {
    if (!audienceUrl) return;
    navigator.clipboard.writeText(audienceUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 사람당 1표(고유 참여자 수) 계산
  const uniqueParticipants = new Set(
    votes.map((v) => v.voter_id || v.id)
  ).size;

  const qrImageUrl = audienceUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=12&data=${encodeURIComponent(
        audienceUrl
      )}`
    : "";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 flex flex-col items-center">
      {dbError && (
        <div className="w-full max-w-7xl mb-4 bg-rose-950 border border-rose-500 text-rose-200 px-5 py-3 rounded-2xl text-sm font-bold">
          ⚠️ {dbError}
        </div>
      )}

      {/* 발표자 상단 컨트롤 바 */}
      <header className="w-full max-w-7xl bg-slate-900 border border-indigo-500/40 rounded-2xl px-6 py-4 mb-6 flex flex-col xl:flex-row items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs font-extrabold text-emerald-400 tracking-wider uppercase">
              LIVE HOST DASHBOARD · 4개 라운드 실시간 동시 집계
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white mt-0.5">
            서울대 회계정보와 경영의사결정 · 1조 실시간 브리핑 보드
          </h1>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {/* 총 참여 인원 배지 */}
          <div className="bg-slate-950 border border-slate-800 px-4 py-2 rounded-xl text-right">
            <p className="text-[11px] text-slate-400">총 참여 인원 (1인 1표)</p>
            <p className="text-base font-black text-indigo-400">{uniqueParticipants}명 참여함</p>
          </div>

          {/* 청중 접속용 QR코드 모달 버튼 */}
          <button
            onClick={() => setShowQrModal(true)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/50 text-white text-xs md:text-sm font-black cursor-pointer transition-all shadow-md flex items-center gap-1.5"
          >
            <span>📱 청중 QR코드 띄우기</span>
          </button>

          {/* 전체 정답 공개 버튼 */}
          <button
            onClick={handleToggleAll}
            className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs md:text-sm font-black cursor-pointer transition-all shadow-md"
          >
            {allRevealed ? "🙈 전체 정답 숨기기" : "👁️ 전체 정답 한번에 공개"}
          </button>

          {/* 초기화 버튼 */}
          <button
            onClick={handleResetVotes}
            disabled={isResetting}
            className="px-3.5 py-2.5 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-500/40 text-rose-300 text-xs font-bold cursor-pointer transition-all"
          >
            {isResetting ? "초기화 중..." : "🗑️ 투표 초기화"}
          </button>
        </div>
      </header>

      {/* 청중 접속용 대형 QR코드 모달 창 */}
      {showQrModal && (
        <div
          onClick={() => setShowQrModal(false)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-slate-900 border-2 border-indigo-500/50 rounded-3xl p-6 md:p-8 shadow-2xl text-center relative"
          >
            <button
              onClick={() => setShowQrModal(false)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold flex items-center justify-center cursor-pointer"
            >
              ✕
            </button>

            <span className="inline-block px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-extrabold mb-2">
              서울대 회계정보와 경영의사결정 · 1조
            </span>
            <h2 className="text-2xl font-black text-white">
              스마트폰 카메라로 스캔하세요! 📱
            </h2>
            <p className="text-xs md:text-sm text-slate-400 mt-1">
              접속 후 4개 기업의 매수/패스를 선택하면 화면에 실시간 집계됩니다.
            </p>

            {/* 흰색 배경 QR코드 박스 (스캔 인식률 극대화) */}
            <div className="my-6 bg-white p-4 rounded-2xl inline-block shadow-inner">
              {qrImageUrl ? (
                <img
                  src={qrImageUrl}
                  alt="청중 접속 QR 코드"
                  className="w-60 h-60 md:w-64 md:h-64 object-contain"
                />
              ) : (
                <div className="w-60 h-60 flex items-center justify-center text-slate-500 text-sm">
                  QR 생성 중...
                </div>
              )}
            </div>

            {/* 실시간 접속 인원 표시 */}
            <div className="mb-4">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-sm font-black">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                현재 {uniqueParticipants}명 실시간 투표 참여 중
              </span>
            </div>

            {/* 접속 주소 & 복사 버튼 */}
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl p-2">
              <input
                type="text"
                readOnly
                value={audienceUrl}
                className="w-full bg-transparent text-xs text-slate-300 px-2 outline-none font-mono"
              />
              <button
                onClick={handleCopyUrl}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
              >
                {copied ? "복사됨!" : "링크 복사"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4개 라운드 동시 출력 2x2 그리드 */}
      <main className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-5">
        {SCENARIOS.map((scenario) => {
          const roundVotes = votes.filter((v) => v.round_id === scenario.id);
          const buyCount = roundVotes.filter((v) => v.choice === "BUY").length;
          const passCount = roundVotes.filter((v) => v.choice === "PASS").length;
          const totalCount = buyCount + passCount;

          const buyPct = totalCount === 0 ? 0 : Math.round((buyCount / totalCount) * 100);
          const passPct = totalCount === 0 ? 0 : 100 - buyPct;
          const isRevealed = !!revealedMap[scenario.id];

          return (
            <section
              key={scenario.id}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 shadow-xl flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-3 py-1 rounded-full text-xs font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    ROUND {scenario.id}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${
                      scenario.sector === "FINANCIAL"
                        ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                        : "bg-slate-800 text-slate-300 border-slate-700"
                    }`}
                  >
                    {scenario.sectorBadge}
                  </span>
                </div>

                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-2xl border border-slate-700 shrink-0">
                    {scenario.emoji}
                  </div>
                  <div>
                    <h2 className="text-lg md:text-xl font-black text-white">
                      {scenario.companyName}
                    </h2>
                    <p className="text-xs text-slate-400">{scenario.tagline}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-5">
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                    <p className="text-[11px] text-slate-400 font-semibold">① 당기순이익</p>
                    <p
                      className={`text-sm md:text-base font-black mt-0.5 ${
                        scenario.niSign === "+" ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {scenario.niDelta}
                    </p>
                  </div>

                  <div className="bg-slate-950 border border-indigo-500/40 rounded-xl p-2.5">
                    <p className="text-[11px] text-amber-300 font-extrabold truncate">
                      ② {scenario.ociItemName}
                    </p>
                    <p
                      className={`text-sm md:text-base font-black mt-0.5 ${
                        scenario.ociSign === "+" ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {scenario.ociDelta}
                    </p>
                  </div>

                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                    <p className="text-[11px] text-slate-300 font-semibold">③ 포괄이익</p>
                    <p
                      className={`text-sm md:text-base font-black mt-0.5 ${
                        scenario.ciSign === "+" ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {scenario.ciDelta}
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
                    <span className="text-emerald-400">
                      🚀 매수 (BUY): {buyCount}명 ({buyPct}%)
                    </span>
                    <span className="text-slate-400">총 {totalCount}명</span>
                    <span className="text-rose-400">
                      ❌ 패스 (PASS): {passCount}명 ({passPct}%)
                    </span>
                  </div>

                  <div className="w-full h-11 bg-slate-950 rounded-xl overflow-hidden flex border border-slate-800 p-1">
                    {totalCount === 0 ? (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-500 font-semibold">
                        청중 투표 대기 중... (0명)
                      </div>
                    ) : (
                      <>
                        {buyCount > 0 && (
                          <div
                            style={{ width: `${buyPct}%` }}
                            className="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 rounded-l-lg flex items-center justify-start px-3 transition-all duration-500 overflow-hidden"
                          >
                            <span className="text-xs md:text-sm font-black text-white whitespace-nowrap">
                              {buyPct}%
                            </span>
                          </div>
                        )}
                        {passCount > 0 && (
                          <div
                            style={{ width: `${passPct}%` }}
                            className={`h-full bg-gradient-to-r from-rose-600 to-rose-500 ${
                              buyCount === 0 ? "rounded-lg" : "rounded-r-lg"
                            } flex items-center justify-end px-3 transition-all duration-500 overflow-hidden`}
                          >
                            <span className="text-xs md:text-sm font-black text-white whitespace-nowrap">
                              {passPct}%
                            </span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-2">
                <button
                  onClick={() => toggleReveal(scenario.id)}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs md:text-sm font-black transition-all cursor-pointer ${
                    isRevealed
                      ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                      : "bg-indigo-600/90 hover:bg-indigo-500 text-white"
                  }`}
                >
                  {isRevealed ? "▲ 해설 접기" : "👁️ 이 라운드 정답 & 논문 해설 공개"}
                </button>

                {isRevealed && (
                  <div className="mt-3 bg-slate-950 border border-emerald-500/40 rounded-2xl p-4">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="px-2.5 py-0.5 rounded bg-emerald-500 text-slate-950 text-[11px] font-black">
                        정답: {scenario.correctAction === "BUY" ? "🚀 매수 (BUY)" : "❌ 패스 (PASS)"}
                      </span>
                      <span className="text-xs font-bold text-slate-300">
                        실제 주가:{" "}
                        <strong
                          className={
                            scenario.stockReturn > 0 ? "text-emerald-400" : "text-rose-400"
                          }
                        >
                          {scenario.stockReturn > 0
                            ? `+${scenario.stockReturn}%`
                            : `${scenario.stockReturn}%`}
                        </strong>
                      </span>
                    </div>
                    <p className="text-sm font-extrabold text-white">{scenario.verdictTitle}</p>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {scenario.explanation}
                    </p>
                    <p className="text-[11px] text-indigo-300 mt-2 pt-2 border-t border-slate-800">
                      📚 {scenario.paperInsight}
                    </p>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}

// ==========================================
// 2. 청중(Audience) 전용 블라인드 플레이 화면
// ==========================================
function AudienceGame() {
  const [hasStarted, setHasStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userChoices, setUserChoices] = useState<("BUY" | "PASS")[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [voterId, setVoterId] = useState<string>("");

  useEffect(() => {
    let storedId = localStorage.getItem("earnings_tinder_voter_id");
    if (!storedId) {
      storedId =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `voter_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      localStorage.setItem("earnings_tinder_voter_id", storedId);
    }
    setVoterId(storedId);
  }, []);

  const currentScenario = SCENARIOS[currentIdx];

  const handleVoteAndNext = async (choice: "BUY" | "PASS") => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const { error } = await supabase.from("earnings_votes").upsert(
      {
        voter_id: voterId,
        round_id: currentScenario.id,
        choice,
      },
      { onConflict: "voter_id,round_id" }
    );

    if (error) {
      alert(`투표 전송 오류: ${error.message}`);
      setIsSubmitting(false);
      return;
    }

    const updatedChoices = [...userChoices, choice];
    setUserChoices(updatedChoices);
    setIsSubmitting(false);

    if (currentIdx + 1 < SCENARIOS.length) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      setIsFinished(true);
    }
  };

  const finalReturn = userChoices.reduce((acc, choice, idx) => {
    if (choice === "BUY") {
      return acc + SCENARIOS[idx].stockReturn;
    }
    return acc;
  }, 0);

  const correctCount = userChoices.reduce((acc, choice, idx) => {
    return choice === SCENARIOS[idx].correctAction ? acc + 1 : acc;
  }, 0);

  const handleRestart = () => {
    setHasStarted(false);
    setCurrentIdx(0);
    setUserChoices([]);
    setIsFinished(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 md:p-8 font-sans">
      {!hasStarted ? (
        <section className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl p-8 md:p-12 shadow-2xl text-center relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 mb-8 space-y-1.5">
            <p className="text-xs md:text-sm font-medium text-slate-400 tracking-wide">
              서울대학교 경영대학{" "}
              <span className="text-slate-300 font-semibold">
                &lsquo;회계정보와 경영의사결정&rsquo;
              </span>
            </p>
            <p className="text-[11px] md:text-xs text-slate-400">
              <span className="text-indigo-400 font-semibold">1조 발표</span> : 임서경 · 손민진 · 최혁준 · 김정훈 · 권혁수
            </p>
          </div>

          <div className="relative z-10 bg-slate-950/90 border border-slate-800 rounded-2xl px-5 py-4 mb-8 max-w-2xl mx-auto">
            <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-indigo-400 mb-1.5">
              Target Research Paper · JAE (1999)
            </span>
            <h2 className="text-sm md:text-base font-bold text-slate-200 italic leading-snug">
              &ldquo;Is comprehensive income superior to net income as a measure of firm performance?&rdquo;
            </h2>
            <p className="text-[11px] text-slate-500 mt-1">
              Dan Dhaliwal, K.R. Subramanyam, &amp; Robert Trezevant
            </p>
          </div>

          <div className="relative z-10 mb-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold mb-4">
              <span>📊 실증 회계 인터랙티브 투자 시뮬레이션</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white leading-tight">
              속지 마! 이 실적
              <br className="sm:hidden" />{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-emerald-300 to-amber-300">
                찐이야 거품이야? 💸
              </span>
            </h1>
            <p className="text-xs md:text-sm text-slate-400 mt-4 max-w-lg mx-auto leading-relaxed">
              4개 기업의 실적 변동을 보고 <strong className="text-slate-200">매수(BUY)</strong> 또는{" "}
              <strong className="text-slate-200">패스(PASS)</strong>를 선택하세요!
              <br />
              선택 결과는 발표자 화면에 실시간 집계되며, 최종 성적은 4라운드 종료 후 공개됩니다.
            </p>
          </div>

          <div className="relative z-10">
            <button
              onClick={() => setHasStarted(true)}
              className="inline-flex items-center justify-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-emerald-500 text-white font-black text-lg md:text-xl shadow-xl shadow-indigo-950/80 border border-indigo-400/40 transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.99]"
            >
              <span>🚀 GAME START</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          <header className="w-full max-w-3xl flex items-center justify-between gap-4 mb-6 bg-slate-900/90 border border-slate-800 px-6 py-4 rounded-2xl shadow-lg">
            <div>
              <span className="text-[11px] font-semibold text-slate-400">
                서울대 회계정보와 경영의사결정 · 1조 발표
              </span>
              <h1 className="text-lg md:text-xl font-extrabold text-white">
                속지 마! 이 실적 찐이야 거품이야? 💸
              </h1>
            </div>

            <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800 text-right">
              <p className="text-[11px] text-slate-400">진행 현황</p>
              <p className="text-base font-black text-indigo-400">
                {isFinished ? "완료!" : `${currentIdx + 1} / ${SCENARIOS.length} 라운드`}
              </p>
            </div>
          </header>

          {!isFinished ? (
            <main className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {currentScenario.round}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    currentScenario.sector === "FINANCIAL"
                      ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                      : "bg-slate-800 text-slate-300 border-slate-700"
                  }`}
                >
                  {currentScenario.sectorBadge}
                </span>
              </div>

              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center text-4xl shadow-inner border border-slate-700">
                  {currentScenario.emoji}
                </div>
                <div>
                  <h2 className="text-2xl font-extrabold text-white">
                    {currentScenario.companyName}
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">{currentScenario.tagline}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-6">
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-xs text-slate-400 font-semibold">① 당기순이익 (ΔNI)</p>
                    <span
                      className={`text-xs font-black px-2 py-0.5 rounded ${
                        currentScenario.niSign === "+"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-rose-500/20 text-rose-400"
                      }`}
                    >
                      {currentScenario.niSign}
                    </span>
                  </div>
                  <p
                    className={`text-2xl font-black mt-2 ${
                      currentScenario.niSign === "+" ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {currentScenario.niDelta}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {currentScenario.niPrev} → {currentScenario.niCurr}
                  </p>
                </div>

                <div className="bg-slate-950/90 border-2 border-indigo-500/40 rounded-2xl p-4 flex flex-col justify-between shadow-md shadow-indigo-950/30">
                  <div className="flex items-start justify-between gap-1.5">
                    <p className="text-xs text-indigo-300 font-semibold leading-snug">
                      ② 기타포괄손익{" "}
                      <span className="text-sm font-black text-amber-300 underline decoration-amber-400/50 underline-offset-4">
                        {currentScenario.ociItemName}
                      </span>
                    </p>
                    <span
                      className={`shrink-0 text-xs font-black px-2 py-0.5 rounded ${
                        currentScenario.ociSign === "+"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-rose-500/20 text-rose-400"
                      }`}
                    >
                      {currentScenario.ociSign}
                    </span>
                  </div>
                  <p
                    className={`text-2xl font-black mt-2 ${
                      currentScenario.ociSign === "+" ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {currentScenario.ociDelta}
                  </p>
                  <p className="text-[11px] text-slate-400 font-medium mt-1">
                    {currentScenario.ociSubLabel}
                  </p>
                </div>

                <div className="bg-gradient-to-br from-indigo-950/60 to-slate-950 border border-indigo-500/40 rounded-2xl p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-xs text-slate-300 font-semibold">③ 포괄이익 (ΔCI)</p>
                    <span
                      className={`text-xs font-black px-2 py-0.5 rounded ${
                        currentScenario.ciSign === "+"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-rose-500/20 text-rose-400"
                      }`}
                    >
                      {currentScenario.ciSign}
                    </span>
                  </div>
                  <p
                    className={`text-2xl font-black mt-2 ${
                      currentScenario.ciSign === "+" ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {currentScenario.ciDelta}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {currentScenario.ciPrev} → {currentScenario.ciCurr}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <p className="text-center text-base md:text-lg font-bold text-slate-200 mb-5">
                  🤔 {currentScenario.question}
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => handleVoteAndNext("PASS")}
                    disabled={isSubmitting}
                    className="py-4 px-6 rounded-2xl bg-slate-800 hover:bg-rose-950/70 border border-slate-700 hover:border-rose-500/50 text-slate-200 hover:text-rose-300 font-extrabold text-lg transition-all cursor-pointer flex flex-col items-center gap-1 disabled:opacity-50"
                  >
                    <span>❌ 패스 (PASS)</span>
                    <span className="text-xs font-normal text-slate-400">
                      거품일 수 있으니 관망
                    </span>
                  </button>
                  <button
                    onClick={() => handleVoteAndNext("BUY")}
                    disabled={isSubmitting}
                    className="py-4 px-6 rounded-2xl bg-indigo-600 hover:bg-emerald-600 border border-indigo-400/50 hover:border-emerald-400 text-white font-extrabold text-lg shadow-lg shadow-indigo-950 transition-all cursor-pointer flex flex-col items-center gap-1 disabled:opacity-50"
                  >
                    <span>🚀 매수 (BUY)</span>
                    <span className="text-xs font-normal text-indigo-200">
                      실적 믿고 자금 투입
                    </span>
                  </button>
                </div>
              </div>
            </main>
          ) : (
            <section className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl text-center">
              <div className="text-5xl mb-3">🏆</div>
              <h2 className="text-2xl md:text-3xl font-black text-white">
                투표 완료! 내 최종 펀드 수익률{" "}
                <span
                  className={
                    finalReturn >= 0 ? "text-emerald-400" : "text-rose-400"
                  }
                >
                  {finalReturn > 0 ? `+${finalReturn}%` : `${finalReturn}%`}
                </span>
              </h2>
              <p className="text-slate-400 text-sm mt-2">
                총 {SCENARIOS.length}개 기업 중 {correctCount}개 기업의 진짜 가치를 맞혔습니다!
                <br />
                <span className="text-indigo-400 font-semibold">
                  앞쪽 발표자 화면에서 전체 청중 투표 결과와 상세 해설을 확인해 주세요 👀
                </span>
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-6 text-left">
                {SCENARIOS.map((s, idx) => {
                  const myPick = userChoices[idx];
                  const isHit = myPick === s.correctAction;
                  return (
                    <div
                      key={s.id}
                      className={`p-3 rounded-xl border ${
                        isHit
                          ? "bg-emerald-950/30 border-emerald-500/40"
                          : "bg-rose-950/30 border-rose-500/40"
                      }`}
                    >
                      <p className="text-[11px] font-bold text-slate-400">R{s.id} · {s.companyName}</p>
                      <p className="text-xs font-extrabold text-white mt-1">
                        내 선택: {myPick} ({isHit ? "적중" : "오답"})
                      </p>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        주가: {s.stockReturn > 0 ? `+${s.stockReturn}%` : `${s.stockReturn}%`}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 text-left bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h3 className="text-base font-extrabold text-indigo-400 border-b border-slate-800 pb-2">
                  📌 Dhaliwal, Subramanyam, &amp; Trezevant (1999) 핵심 결론
                </h3>

                <div className="flex items-start gap-3">
                  <span className="text-lg">1️⃣</span>
                  <div>
                    <p className="text-sm font-bold text-white">
                      포괄이익(CI)은 당기순이익(NI)보다 우월하지 않다
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      전체 기업(N=11,425) 기준, 포괄이익은 당기순이익보다 주가수익률 설명력(R²)과 미래 이익 예측력이 낮습니다.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-lg">2️⃣</span>
                  <div>
                    <p className="text-sm font-bold text-white">
                      원인은 OCI에 섞인 &apos;노이즈(Noise)&apos; 때문
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      외화환산조정과 최소연금부채조정은 일시적·추정적 변동이 커서 이익의 질을 흐립니다.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-lg">3️⃣</span>
                  <div>
                    <p className="text-sm font-bold text-amber-300">
                      단 하나의 예외: 금융업의 유가증권 미실현손익
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      금융업(Financial Sector)에서는 유가증권 평가손익이 본업의 핵심 가치이므로 포괄이익의 가치관련성이 유의미하게 높습니다.
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={handleRestart}
                className="mt-6 px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm transition-all cursor-pointer"
              >
                🔄 첫 화면으로 돌아가기
              </button>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function MainRouter() {
  const searchParams = useSearchParams();
  const isHost = searchParams.get("host") === "1";
  return isHost ? <HostDashboard /> : <AudienceGame />;
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
      <MainRouter />
    </Suspense>
  );
}
