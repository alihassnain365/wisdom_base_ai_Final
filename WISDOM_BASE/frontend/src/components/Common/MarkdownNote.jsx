import { useEffect, useMemo, useState } from "react";

let mermaidModule;

async function loadMermaid() {
    if (!mermaidModule) {
        const module = await import("mermaid");
        mermaidModule = module.default;
        mermaidModule.initialize({
            startOnLoad: false,
            securityLevel: "strict",
            theme: "base",
            themeVariables: {
                background: "#ffffff",
                primaryColor: "#eef6ff",
                primaryTextColor: "#162033",
                primaryBorderColor: "#7aa7d9",
                lineColor: "#64748b",
                secondaryColor: "#f6f0ff",
                tertiaryColor: "#eefaf4",
                fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
            },
        });
    }

    return mermaidModule;
}

function inlineFormat(text, keyPrefix) {
    const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean);

    return parts.map((part, index) => {
        const key = `${keyPrefix}-inline-${index}`;

        if (part.startsWith("`") && part.endsWith("`")) {
            return <code key={key}>{part.slice(1, -1)}</code>;
        }

        if (part.startsWith("**") && part.endsWith("**")) {
            return <strong key={key}>{part.slice(2, -2)}</strong>;
        }

        return <span key={key}>{part}</span>;
    });
}

function MermaidDiagram({ code, index }) {
    const [svg, setSvg] = useState("");
    const [error, setError] = useState("");
    const chartId = useMemo(() => `wisdom-chart-${index}-${Math.random().toString(36).slice(2)}`, [index]);

    useEffect(() => {
        let active = true;

        async function renderDiagram() {
            try {
                const mermaid = await loadMermaid();
                const result = await mermaid.render(chartId, code);

                if (active) {
                    setSvg(result.svg);
                    setError("");
                }
            } catch {
                if (active) {
                    setError("Diagram could not be rendered.");
                }
            }
        }

        renderDiagram();

        return () => {
            active = false;
        };
    }, [chartId, code]);

    if (error) {
        return (
            <pre className="note-code">
                <code>{code}</code>
            </pre>
        );
    }

    return (
        <div
            aria-label="Generated study diagram"
            className="note-diagram"
            dangerouslySetInnerHTML={{ __html: svg }}
        />
    );
}

function renderTable(lines, startIndex, keyPrefix) {
    const rows = [];
    let index = startIndex;

    while (index < lines.length && lines[index].includes("|")) {
        rows.push(lines[index]);
        index += 1;
    }

    const cleanRows = rows
        .filter((row) => !/^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(row))
        .map((row) => row.replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim()));

    if (cleanRows.length === 0) {
        return { node: null, nextIndex: index };
    }

    const [head, ...body] = cleanRows;

    return {
        nextIndex: index,
        node: (
            <div className="note-table-wrap" key={`${keyPrefix}-table-${startIndex}`}>
                <table className="note-table">
                    <thead>
                        <tr>
                            {head.map((cell, cellIndex) => (
                                <th key={`${keyPrefix}-th-${cellIndex}`}>{inlineFormat(cell, `${keyPrefix}-th-${cellIndex}`)}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {body.map((row, rowIndex) => (
                            <tr key={`${keyPrefix}-tr-${rowIndex}`}>
                                {row.map((cell, cellIndex) => (
                                    <td key={`${keyPrefix}-td-${rowIndex}-${cellIndex}`}>
                                        {inlineFormat(cell, `${keyPrefix}-td-${rowIndex}-${cellIndex}`)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        ),
    };
}

function renderTextBlock(lines, keyPrefix) {
    const nodes = [];
    let index = 0;

    while (index < lines.length) {
        const line = lines[index];
        const trimmed = line.trim();

        if (!trimmed) {
            index += 1;
            continue;
        }

        if (/^---+$/.test(trimmed)) {
            nodes.push(<hr key={`${keyPrefix}-hr-${index}`} />);
            index += 1;
            continue;
        }

        if (trimmed.startsWith("### ")) {
            nodes.push(<h3 key={`${keyPrefix}-h3-${index}`}>{inlineFormat(trimmed.slice(4), `${keyPrefix}-h3-${index}`)}</h3>);
            index += 1;
            continue;
        }

        if (trimmed.startsWith("## ")) {
            nodes.push(<h2 key={`${keyPrefix}-h2-${index}`}>{inlineFormat(trimmed.slice(3), `${keyPrefix}-h2-${index}`)}</h2>);
            index += 1;
            continue;
        }

        if (trimmed.startsWith("> ")) {
            const quoteLines = [];

            while (index < lines.length && lines[index].trim().startsWith("> ")) {
                quoteLines.push(lines[index].trim().slice(2));
                index += 1;
            }

            nodes.push(
                <blockquote key={`${keyPrefix}-quote-${index}`}>
                    {quoteLines.map((quote, quoteIndex) => (
                        <p key={`${keyPrefix}-quote-line-${quoteIndex}`}>
                            {inlineFormat(quote, `${keyPrefix}-quote-line-${quoteIndex}`)}
                        </p>
                    ))}
                </blockquote>
            );
            continue;
        }

        if (/^[-*]\s+/.test(trimmed)) {
            const items = [];

            while (index < lines.length && /^[-*]\s+/.test(lines[index].trim())) {
                items.push(lines[index].trim().replace(/^[-*]\s+/, ""));
                index += 1;
            }

            nodes.push(
                <ul key={`${keyPrefix}-ul-${index}`}>
                    {items.map((item, itemIndex) => (
                        <li key={`${keyPrefix}-li-${itemIndex}`}>{inlineFormat(item, `${keyPrefix}-li-${itemIndex}`)}</li>
                    ))}
                </ul>
            );
            continue;
        }

        if (/^\d+\.\s+/.test(trimmed)) {
            const items = [];

            while (index < lines.length && /^\d+\.\s+/.test(lines[index].trim())) {
                items.push(lines[index].trim().replace(/^\d+\.\s+/, ""));
                index += 1;
            }

            nodes.push(
                <ol key={`${keyPrefix}-ol-${index}`}>
                    {items.map((item, itemIndex) => (
                        <li key={`${keyPrefix}-oli-${itemIndex}`}>{inlineFormat(item, `${keyPrefix}-oli-${itemIndex}`)}</li>
                    ))}
                </ol>
            );
            continue;
        }

        if (trimmed.includes("|") && lines[index + 1]?.includes("---")) {
            const { node, nextIndex } = renderTable(lines, index, keyPrefix);

            if (node) {
                nodes.push(node);
                index = nextIndex;
                continue;
            }
        }

        const paragraph = [];

        while (
            index < lines.length &&
            lines[index].trim() &&
            !lines[index].trim().startsWith("## ") &&
            !lines[index].trim().startsWith("### ") &&
            !/^[-*]\s+/.test(lines[index].trim()) &&
            !/^\d+\.\s+/.test(lines[index].trim()) &&
            !/^---+$/.test(lines[index].trim()) &&
            !lines[index].trim().startsWith("> ")
        ) {
            paragraph.push(lines[index].trim());
            index += 1;
        }

        nodes.push(
            <p key={`${keyPrefix}-p-${index}`}>
                {inlineFormat(paragraph.join(" "), `${keyPrefix}-p-${index}`)}
            </p>
        );
    }

    return nodes;
}

function splitMarkdown(markdown) {
    const blocks = [];
    const fencePattern = /```(\w+)?\n([\s\S]*?)```/g;
    let cursor = 0;
    let match = fencePattern.exec(markdown);

    while (match) {
        if (match.index > cursor) {
            blocks.push({ type: "text", value: markdown.slice(cursor, match.index) });
        }

        blocks.push({
            language: (match[1] || "").toLowerCase(),
            type: "code",
            value: match[2].trim(),
        });

        cursor = match.index + match[0].length;
        match = fencePattern.exec(markdown);
    }

    if (cursor < markdown.length) {
        blocks.push({ type: "text", value: markdown.slice(cursor) });
    }

    return blocks;
}

export default function MarkdownNote({ children }) {
    const markdown = typeof children === "string" ? children : "";
    const blocks = splitMarkdown(markdown);

    return (
        <div className="markdown-note">
            {blocks.map((block, index) => {
                if (block.type === "code" && block.language === "mermaid") {
                    return <MermaidDiagram code={block.value} index={index} key={`diagram-${index}`} />;
                }

                if (block.type === "code") {
                    return (
                        <pre className="note-code" key={`code-${index}`}>
                            <code>{block.value}</code>
                        </pre>
                    );
                }

                return renderTextBlock(block.value.split("\n"), `block-${index}`);
            })}
        </div>
    );
}
