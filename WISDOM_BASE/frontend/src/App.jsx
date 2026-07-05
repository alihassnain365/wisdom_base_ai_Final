import { useMemo, useState } from "react";
import ChatWindow from "./components/Chat/ChatWindow";
import Button from "./components/Common/Button";
import MarkdownNote from "./components/Common/MarkdownNote";
import MemoryCard from "./components/Memory/MemoryCard";
import SaveInsightButton from "./components/Memory/SaveInsightButton";
import SideBar from "./components/Sidebar/SideBar";
import useChat from "./hooks/useChat";
import useSelection from "./hooks/useSelection";
import { generateQuiz, saveInsight, search } from "./services/api";
import "./styles.css";

function StatStrip({ savedCount, searchCount, quizCount }) {
    return (
        <section className="stat-strip" aria-label="Wisdom Base stats">
            <div>
                <strong>{savedCount}</strong>
                <span>Insights saved this session</span>
            </div>
            <div>
                <strong>{searchCount}</strong>
                <span>Memory searches</span>
            </div>
            <div>
                <strong>{quizCount}</strong>
                <span>Quizzes generated</span>
            </div>
        </section>
    );
}

function InsightComposer({ onSaved }) {
    const [insight, setInsight] = useState("");

    return (
        <section className="tool-panel">
            <div className="panel-title">
                <p className="eyebrow">Capture</p>
                <h2>Save Insight</h2>
            </div>
            <textarea
                aria-label="Insight text"
                onChange={(event) => setInsight(event.target.value)}
                placeholder="Write any idea worth remembering, e.g. a formula, definition, case law, experiment result, quote, or lecture insight."
                rows="6"
                value={insight}
            />
            <SaveInsightButton
                insight={insight}
                onSaved={() => {
                    setInsight("");
                    onSaved();
                }}
            />
        </section>
    );
}

function SearchMemory({ onSearchComplete }) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [hasSearched, setHasSearched] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSearch(event) {
        event.preventDefault();

        if (!query.trim()) {
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const response = await search(query);
            const data = Array.isArray(response?.data) ? response.data : [];
            setResults(data);
            setHasSearched(true);
            onSearchComplete();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not search memories.");
            setResults([]);
            setHasSearched(true);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <section className="tool-panel memory-search">
            <div className="panel-title">
                <p className="eyebrow">Recall</p>
                <h2>Search Memory</h2>
            </div>
            <form className="stacked-form" onSubmit={handleSearch}>
                <input
                    aria-label="Search memories"
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by topic, keyword, class, chapter, author, formula, or concept..."
                    value={query}
                />
                <Button disabled={isLoading || !query.trim()} type="submit">
                    {isLoading ? "Searching..." : "Search"}
                </Button>
            </form>
            {error && <p className="inline-error">{error}</p>}
            <div className="memory-results">
                {results.length === 0 && !isLoading ? (
                    <p className="empty-state">
                        {hasSearched
                            ? "No saved notes match this topic yet."
                            : "Your recalled memories will appear here."}
                    </p>
                ) : (
                    results.map((memory, index) => (
                        <MemoryCard index={index} key={index} memory={memory} />
                    ))
                )}
            </div>
        </section>
    );
}

function QuizBuilder({ onQuizComplete }) {
    const [topic, setTopic] = useState("");
    const [quiz, setQuiz] = useState("");
    const [memoriesUsed, setMemoriesUsed] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleQuiz(event) {
        event.preventDefault();

        if (!topic.trim()) {
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const response = await generateQuiz(topic);
            setQuiz(response?.data?.quiz || "No quiz was returned.");
            setMemoriesUsed(Array.isArray(response?.data?.memories_used) ? response.data.memories_used : []);
            onQuizComplete();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not generate quiz.");
            setQuiz("");
            setMemoriesUsed([]);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <section className="tool-panel quiz-panel">
            <div className="panel-title">
                <p className="eyebrow">Practice</p>
                <h2>Quiz Generator</h2>
            </div>
            <form className="stacked-form" onSubmit={handleQuiz}>
                <input
                    aria-label="Quiz topic"
                    onChange={(event) => setTopic(event.target.value)}
                    placeholder="Enter any topic, chapter, paper, lecture, or concept..."
                    value={topic}
                />
                <Button disabled={isLoading || !topic.trim()} type="submit">
                    {isLoading ? "Generating..." : "Generate Quiz"}
                </Button>
            </form>
            {error && <p className="inline-error">{error}</p>}
            {quiz ? (
                <div className="quiz-output">
                    <MarkdownNote>{quiz}</MarkdownNote>
                    <span>{memoriesUsed.length} recalled memories used</span>
                </div>
            ) : (
                <p className="empty-state">Generate a quiz from what Wisdom Base remembers about a topic.</p>
            )}
        </section>
    );
}

function TimelineView() {
    return (
        <section className="feature-panel">
            <p className="eyebrow">Timeline</p>
            <h2>Learning Commits</h2>
            <div className="timeline">
                <div>
                    <strong>Today</strong>
                    <span>Chat, saved insights, searches, and quizzes are tracked in this session.</span>
                </div>
                <div>
                    <strong>Next backend step</strong>
                    <span>Add persisted events so this becomes a GitHub-style learning history.</span>
                </div>
                <div>
                    <strong>Future</strong>
                    <span>Knowledge graph, weak-topic detection, PDF learning, and revision mode.</span>
                </div>
            </div>
        </section>
    );
}

export default function App() {
    const [activeView, setActiveView] = useState("chat");
    const [savedCount, setSavedCount] = useState(0);
    const [searchCount, setSearchCount] = useState(0);
    const [quizCount, setQuizCount] = useState(0);
    const [selectionStatus, setSelectionStatus] = useState("");
    const [isSavingSelection, setIsSavingSelection] = useState(false);
    const { clearSelection, selection } = useSelection();
    const chat = useChat();

    async function saveSelectedText() {
        if (!selection.trim() || isSavingSelection) {
            return;
        }

        setIsSavingSelection(true);
        setSelectionStatus("");

        try {
            await saveInsight(selection);
            setSavedCount((count) => count + 1);
            setSelectionStatus("Selected text saved.");
            clearSelection();
        } catch (err) {
            setSelectionStatus(err instanceof Error ? err.message : "Could not save selected text.");
        } finally {
            setIsSavingSelection(false);
        }
    }

    const mainContent = useMemo(() => {
        if (activeView === "memory") {
            return (
                <div className="content-grid two-columns">
                    <InsightComposer onSaved={() => setSavedCount((count) => count + 1)} />
                    <SearchMemory onSearchComplete={() => setSearchCount((count) => count + 1)} />
                </div>
            );
        }

        if (activeView === "quiz") {
            return <QuizBuilder onQuizComplete={() => setQuizCount((count) => count + 1)} />;
        }

        if (activeView === "timeline") {
            return <TimelineView />;
        }

        return (
            <div className="content-grid main-workspace">
                <ChatWindow
                    error={chat.error}
                    isLoading={chat.isLoading}
                    messages={chat.messages}
                    onClear={chat.clearChat}
                    onSaveMessage={async (text) => {
                        await saveInsight(text);
                        setSavedCount((count) => count + 1);
                    }}
                    onSend={chat.sendMessage}
                />
                <div className="side-tools">
                    <InsightComposer onSaved={() => setSavedCount((count) => count + 1)} />
                    <SearchMemory onSearchComplete={() => setSearchCount((count) => count + 1)} />
                </div>
            </div>
        );
    }, [activeView, chat]);

    return (
        <div className="app-shell">
            <SideBar activeView={activeView} onChangeView={setActiveView} />
            <main className="app-main">
                <StatStrip savedCount={savedCount} searchCount={searchCount} quizCount={quizCount} />
                {mainContent}
            </main>

            {selection && (
                <div className="selection-save">
                    <p>{selection}</p>
                    <div>
                        <Button disabled={isSavingSelection} onClick={saveSelectedText} size="small">
                            {isSavingSelection ? "Saving..." : "Save Highlight"}
                        </Button>
                        <button className="text-button" onClick={clearSelection} type="button">
                            Dismiss
                        </button>
                    </div>
                    {selectionStatus && <span>{selectionStatus}</span>}
                </div>
            )}
        </div>
    );
}
