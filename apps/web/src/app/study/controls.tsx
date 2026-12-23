"use client";
import { useRef, useState } from "react";
import { Icon } from "./icons";
import { edit, toggle, useStudy, useTemporary } from "./store";

export function StorageNotice() {
  const temporary = useTemporary();
  return temporary ? (
    <p className="storage-warning" role="status">
      无法保存到此浏览器，学习记录和笔记仅在当前页面会话中有效。刷新前请复制笔记。
    </p>
  ) : null;
}

export function Mark({ id, kind }: { id: string; kind: "saved" | "chart" | "review" | "done" }) {
  const active = !!useStudy().entries[id]?.[kind];
  const labels = {
    saved: ["收藏", "已收藏"],
    chart: ["收藏图解", "已收藏图解"],
    review: ["待复习", "已加入复习"],
    done: ["标记为已学完", "已学完"],
  };
  return (
    <button
      type="button"
      className={`mark mark-${kind}`}
      aria-pressed={active}
      title={
        active
          ? { saved: "取消收藏", chart: "取消收藏图解", review: "移出待复习", done: "撤销完成" }[
              kind
            ]
          : labels[kind][0]
      }
      onClick={() => toggle(id, kind)}
    >
      <Icon name={kind === "done" ? "check" : kind === "review" ? "review" : "bookmark"} />
      {labels[kind][active ? 1 : 0]}
    </button>
  );
}
export function Note({
  id,
  title,
  editing = false,
}: {
  id: string;
  title: string;
  editing?: boolean;
}) {
  const note = useStudy().entries[id]?.note ?? "";
  const [draft, setDraft] = useState("");
  const [confirm, setConfirm] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  function save(value: string) {
    edit(id, { note: value || undefined, edited: value ? Date.now() : undefined });
    dialog.current?.close();
  }
  return (
    <>
      <button
        className="note-trigger"
        type="button"
        data-filled={!!note}
        onClick={() => {
          setDraft(note);
          setConfirm(false);
          dialog.current?.showModal();
          dialog.current?.querySelector("textarea")?.focus();
        }}
      >
        <Icon name="note" />
        {editing ? "编辑笔记" : note ? "我的笔记" : "笔记"}
      </button>
      <dialog className="note-dialog" ref={dialog} aria-label={`${title}的笔记`}>
        <div>
          <h2>我的笔记 · {title}</h2>
          <button type="button" aria-label="关闭笔记" onClick={() => dialog.current?.close()}>
            <Icon name="close" />
          </button>
        </div>
        <textarea
          aria-label="笔记内容"
          placeholder="记下你的理解，或下次想弄清的问题…"
          rows={7}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setConfirm(false);
          }}
        />
        <StorageNotice />
        <div>
          {note && (
            <button type="button" onClick={() => (confirm ? save("") : setConfirm(true))}>
              {confirm ? "确认删除笔记" : "删除笔记"}
            </button>
          )}
          <button type="button" onClick={() => dialog.current?.close()}>
            取消
          </button>
          <button
            className="begin"
            type="button"
            disabled={!draft.trim()}
            onClick={() => save(draft.trim())}
          >
            保存笔记
          </button>
        </div>
      </dialog>
    </>
  );
}
