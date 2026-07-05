import { useState } from "react";
import Button from "../Common/Button";
import Spinner from "../Common/Spinner";
import { saveInsight } from "../../services/api";

export default function SaveInsightButton({ insight, onSaved }) {
    const [isSaving, setIsSaving] = useState(false);
    const [status, setStatus] = useState("");

    async function handleSave() {
        if (!insight.trim() || isSaving) {
            return;
        }

        setIsSaving(true);
        setStatus("");

        try {
            await saveInsight(insight);
            setStatus("Saved to long-term memory.");
            onSaved?.();
        } catch (err) {
            setStatus(err instanceof Error ? err.message : "Could not save insight.");
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <div className="save-insight-action">
            <Button disabled={!insight.trim() || isSaving} onClick={handleSave}>
                {isSaving ? <Spinner label="Saving insight" /> : "Save Insight"}
            </Button>
            {status && <p className="micro-status">{status}</p>}
        </div>
    );
}
