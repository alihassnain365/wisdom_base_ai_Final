import { useEffect, useState } from "react";

export default function useSelection() {
    const [selection, setSelection] = useState("");

    useEffect(() => {
        function handleSelection() {
            const selectedText = window.getSelection()?.toString().trim() || "";

            if (selectedText.length > 4) {
                setSelection(selectedText);
            }
        }

        document.addEventListener("mouseup", handleSelection);
        document.addEventListener("keyup", handleSelection);

        return () => {
            document.removeEventListener("mouseup", handleSelection);
            document.removeEventListener("keyup", handleSelection);
        };
    }, []);

    return {
        clearSelection: () => setSelection(""),
        selection,
    };
}
