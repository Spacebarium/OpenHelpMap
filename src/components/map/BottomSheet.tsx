import { useRef, useState } from "react";
import type { Request, Offer } from "../../types/app";
import styles from "./BottomSheet.module.css";

export type SnapPoint = "collapsed" | "partial" | "expanded";

interface Props {
    snap: SnapPoint;
    onSnapChange: (snap: SnapPoint) => void;
    requests: Request[];
    offers: Offer[];
    selectedRequest: Request | null;
    selectedOffer: Offer | null;
    onDeselect: () => void;
}

const SNAP_PERCENT: Record<SnapPoint, number> = {
    collapsed: 0.04,
    partial: 0.3,
    expanded: 0.8,
};

const SNAP_ORDER: SnapPoint[] = ["collapsed", "partial", "expanded"];
const TAP_THRESHOLD = 8; // px, movement below this is treated as a tap

export default function BottomSheet({
    snap,
    onSnapChange,
    requests,
    offers,
    selectedRequest,
    selectedOffer,
    onDeselect,
}: Props) {
    const [dragHeight, setDragHeight] = useState<number | null>(null);
    const isDragging = useRef(false);
    const dragStartY = useRef(0);
    const dragStartHeight = useRef(0);
    const hasMoved = useRef(false);

    const windowHeight = window.innerHeight;
    const snapHeight = (point: SnapPoint) => Math.round(windowHeight * SNAP_PERCENT[point]);

    const displayHeight = dragHeight ?? snapHeight(snap);

    const resolveSnap = (height: number): SnapPoint =>
        SNAP_ORDER.reduce((closest, point) => {
            const closestDiff = Math.abs(snapHeight(closest) - height);
            const pointDiff = Math.abs(snapHeight(point) - height);
            return pointDiff < closestDiff ? point : closest;
        });

    const cycleSnap = () => {
        if (selectedRequest || selectedOffer) {
            // if viewing details, handle collapses and deselects
            onDeselect();
            return;
        }
        const next: Record<SnapPoint, SnapPoint> = {
            collapsed: "partial",
            partial: "expanded",
            expanded: "collapsed",
        };
        onSnapChange(next[snap]);
    };

    const handlePointerDown = (e: React.PointerEvent) => {
        isDragging.current = true;
        hasMoved.current = false;
        dragStartY.current = e.clientY;
        dragStartHeight.current = displayHeight;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!isDragging.current) return;

        const delta = dragStartY.current - e.clientY;
        if (Math.abs(delta) >= TAP_THRESHOLD) hasMoved.current = true;
        if (!hasMoved.current) return;

        const newHeight = Math.min(
            snapHeight("expanded"),
            Math.max(snapHeight("collapsed"), dragStartHeight.current + delta),
        );
        setDragHeight(newHeight);
    };

    const handlePointerUp = () => {
        if (!isDragging.current) return;
        isDragging.current = false;

        if (!hasMoved.current) {
            // treated as a tap
            setDragHeight(null);
            cycleSnap();
            return;
        }

        // treated as a drag -> snap to nearest point
        const resolved = resolveSnap(dragHeight ?? snapHeight(snap));
        setDragHeight(null);
        if (resolved === "collapsed") {
            onDeselect();
        } else {
            onSnapChange(resolved);
        }
    };

    const hasSelection = selectedRequest !== null || selectedOffer !== null;

    return (
        <>
            {import.meta.env.DEV && (
                <div
                    style={{
                        position: "fixed",
                        top: 8,
                        left: 8,
                        background: "rgba(0,0,0,0.6)",
                        color: "#fff",
                        fontSize: 11,
                        fontFamily: "monospace",
                        padding: "6px 10px",
                        borderRadius: 6,
                        zIndex: 9999,
                        pointerEvents: "none",
                        lineHeight: 1.8,
                    }}
                >
                    <div>snap: {snap}</div>
                    <div>displayHeight: {displayHeight}</div>
                    <div>dragHeight: {dragHeight ?? "null"}</div>
                    <div>hasMoved: {String(hasMoved.current)}</div>
                    <div>hasSelection: {String(hasSelection)}</div>
                    <div>selectedRequest: {selectedRequest?.id ?? "null"}</div>
                    <div>selectedOffer: {selectedOffer?.id ?? "null"}</div>
                </div>
            )}

            <div
                className={styles.sheet}
                style={{
                    height: displayHeight,
                    transition: dragHeight !== null ? "none" : "height 0.3s ease",
                }}
            >
                {/* Handle */}
                <div
                    className={styles.handleArea}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                >
                    <div className={styles.handle} />
                </div>

                {/* Content */}
                <div className={styles.content}>
                    {hasSelection ? (
                        <div className={styles.detailView}>
                            <button className={styles.backBtn} onClick={onDeselect}>
                                ← Back to feed
                            </button>
                            {selectedRequest && (
                                <div>
                                    <h3>{selectedRequest.title}</h3>
                                    <p>{selectedRequest.description}</p>
                                    {/* RequestDetail component goes here */}
                                </div>
                            )}
                            {selectedOffer && (
                                <div>
                                    <h3>{selectedOffer.title}</h3>
                                    <p>{selectedOffer.description}</p>
                                    {/* OfferDetail component goes here */}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className={styles.feedView}>
                            {/* Tabs and feed list go here */}
                            <p className={styles.placeholder}>Feed coming soon</p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
