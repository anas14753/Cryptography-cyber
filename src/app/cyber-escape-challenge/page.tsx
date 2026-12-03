import CyberEscapeRoomStage from "@/features/cyber-escape/components/CyberEscapeRoomStage";

export default function CyberEscapeChallengePage() {
  return (
    <div className="museum-grid-bg flex flex-1 flex-col">
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-3 sm:px-6 sm:py-5 lg:px-8 lg:py-5">
        <CyberEscapeRoomStage />
      </main>
    </div>
  );
}
