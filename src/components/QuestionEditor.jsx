import React, { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Clock,
} from 'lucide-react';
import {
  OPTION_THEMES,
  QUESTION_CATEGORIES,
  createDefaultQuestions,
  getCategoryStyle,
} from '../data/defaultQuestions';

const EMPTY_FORM = {
  category: 'Dershane & Hocalar Özel',
  text: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  duration: 15,
  explanation: '',
};

export default function QuestionEditor({
  questions = [],
  defaultDuration = 15,
  onSaveQuestions,
}) {
  const [form, setForm] = useState({ ...EMPTY_FORM, duration: defaultDuration });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const flashNotice = (msg) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(''), 2400);
  };

  const resetForm = () => {
    setForm({ ...EMPTY_FORM, options: ['', '', '', ''], duration: defaultDuration });
    setEditingId(null);
    setError('');
  };

  const handleOptionChange = (index, value) => {
    setForm((prev) => {
      const nextOptions = [...prev.options];
      nextOptions[index] = value;
      return { ...prev, options: nextOptions };
    });
  };

  const handleStartEdit = (q) => {
    setEditingId(q.id);
    setForm({
      category: q.category || 'Dershane & Hocalar Özel',
      text: q.text || '',
      options: [
        q.options?.[0] || '',
        q.options?.[1] || '',
        q.options?.[2] || '',
        q.options?.[3] || '',
      ],
      correctIndex: Number(q.correctIndex) || 0,
      duration: Number(q.duration) || defaultDuration,
      explanation: q.explanation || '',
    });
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanText = form.text.trim();
    const cleanOptions = form.options.map((opt) => opt.trim());

    if (cleanText.length < 5) {
      setError('Lütfen en az 5 karakterlik bir soru metni yazın.');
      return;
    }
    if (cleanOptions.some((opt) => !opt)) {
      setError('Lütfen A, B, C ve D şıklarının tamamını doldurun.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      let nextList;
      if (editingId) {
        nextList = questions.map((q) =>
          q.id === editingId
            ? {
                ...q,
                category: form.category,
                text: cleanText,
                options: cleanOptions,
                correctIndex: Number(form.correctIndex),
                duration: Number(form.duration) || 15,
                explanation: form.explanation.trim(),
              }
            : q
        );
        await onSaveQuestions(nextList);
        flashNotice('Soru güncellendi!');
      } else {
        const newQuestion = {
          id: `custom_${Date.now().toString(36)}`,
          category: form.category,
          text: cleanText,
          options: cleanOptions,
          correctIndex: Number(form.correctIndex),
          duration: Number(form.duration) || 15,
          explanation: form.explanation.trim(),
          isCustom: true,
        };
        // Yeni eklenen özel soruyu en üste ekle ki öğretmen kolayca görüp yönetebilsin
        nextList = [newQuestion, ...questions];
        await onSaveQuestions(nextList);
        flashNotice('Özel soru yarışmaya eklendi!');
      }
      resetForm();
    } catch {
      setError('Soru kaydedilirken bir hata oluştu.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (questions.length <= 1) {
      setError('Yarışmada en az 1 soru kalmalıdır.');
      return;
    }
    const nextList = questions.filter((q) => q.id !== id);
    await onSaveQuestions(nextList);
    if (editingId === id) resetForm();
    flashNotice('Soru listeden kaldırıldı.');
  };

  const handleMove = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= questions.length) return;
    const nextList = [...questions];
    const [moved] = nextList.splice(index, 1);
    nextList.splice(target, 0, moved);
    await onSaveQuestions(nextList);
  };

  const handleRestoreDefaults = async () => {
    await onSaveQuestions(createDefaultQuestions());
    resetForm();
    flashNotice('20 hazır genel kültür sorusu geri yüklendi.');
  };

  return (
    <div className="space-y-6">
      {/* Soru Ekle / Düzenle Formu */}
      <form
        onSubmit={handleSubmit}
        className="notebook-card rounded-2xl border border-white/12 p-4 sm:p-6"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F59E0B]/15 text-[#F59E0B]">
              {editingId ? <Pencil className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-white sm:text-lg">
                {editingId ? 'Soruyu Düzenle' : 'Yeni Özel Soru Ekle'}
              </h3>
              <p className="text-xs text-slate-400">
                Dershaneye veya hocalara özel esprili sorular ekleyip canlı yarışmaya dahil edin.
              </p>
            </div>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              Vazgeç
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="q-category" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Kategori
            </label>
            <select
              id="q-category"
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              className="min-h-[46px] w-full rounded-xl border border-white/15 bg-[#0E1117] px-3.5 py-2.5 text-base font-medium text-white outline-none transition focus:border-[#F59E0B] sm:text-sm"
            >
              {QUESTION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-[#0E1117] text-white">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="q-duration" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Süre (Saniye)
            </label>
            <select
              id="q-duration"
              value={form.duration}
              onChange={(e) => setForm((prev) => ({ ...prev, duration: Number(e.target.value) }))}
              className="min-h-[46px] w-full rounded-xl border border-white/15 bg-[#0E1117] px-3.5 py-2.5 font-mono text-base font-bold text-white outline-none transition focus:border-[#F59E0B] sm:text-sm"
            >
              {[10, 15, 20, 25, 30].map((sec) => (
                <option key={sec} value={sec} className="bg-[#0E1117] text-white">
                  {sec} saniye
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="q-text" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Soru Metni
          </label>
          <textarea
            id="q-text"
            rows={2}
            value={form.text}
            onChange={(e) => setForm((prev) => ({ ...prev, text: e.target.value }))}
            placeholder="Örn: Dershanemizde kahvesi elinden hiç düşmeyen ve her derse espriyle başlayan hocamız kimdir?"
            className="w-full resize-none rounded-xl border border-white/15 bg-[#0E1117] px-3.5 py-3 text-base text-white placeholder:text-slate-500 outline-none transition focus:border-[#F59E0B] sm:text-sm"
          />
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Şıklar (Doğru şıkkı işaretleyin)
            </span>
            <span className="text-xs font-semibold text-[#22C55E]">
              Doğru Cevap: {OPTION_THEMES[form.correctIndex]?.letter}
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3">
            {OPTION_THEMES.map((theme, idx) => {
              const isCorrect = form.correctIndex === idx;
              return (
                <div
                  key={theme.letter}
                  className={`flex items-center gap-2 rounded-xl border p-2 transition ${
                    isCorrect
                      ? 'border-[#22C55E] bg-[#22C55E]/10'
                      : 'border-white/12 bg-[#0E1117]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, correctIndex: idx }))}
                    title={`${theme.letter} şıkkını doğru cevap yap`}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-extrabold transition ${
                      isCorrect
                        ? 'bg-[#22C55E] text-slate-950'
                        : `${theme.softBgClass} ${theme.textClass} hover:opacity-90`
                    }`}
                  >
                    {isCorrect ? <Check className="h-4 w-4 stroke-[3]" /> : theme.letter}
                  </button>
                  <input
                    type="text"
                    value={form.options[idx]}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    placeholder={`${theme.letter} şıkkını yazın...`}
                    className="w-full bg-transparent px-1 py-1.5 text-base text-white placeholder:text-slate-500 outline-none sm:text-sm"
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="q-explanation" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Cevap Açıklaması / Esprili Not (İsteğe Bağlı)
          </label>
          <input
            id="q-explanation"
            type="text"
            value={form.explanation}
            onChange={(e) => setForm((prev) => ({ ...prev, explanation: e.target.value }))}
            placeholder="Süre bitince ekranda görünecek kısa bilgi veya şaka..."
            className="min-h-[46px] w-full rounded-xl border border-white/15 bg-[#0E1117] px-3.5 py-2.5 text-base text-white placeholder:text-slate-500 outline-none transition focus:border-[#F59E0B] sm:text-sm"
          />
        </div>

        {error && (
          <p className="mt-3 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2 text-xs font-semibold text-[#FCA5A5]">
            {error}
          </p>
        )}

        {savedNotice && (
          <p className="mt-3 rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 px-3.5 py-2 text-xs font-semibold text-[#86EFAC]">
            {savedNotice}
          </p>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white sm:w-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            20 Hazır Soruyu Sıfırla
          </button>

          <button
            id="save-custom-question-btn"
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#22C55E] px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-[#16A34A] active:scale-[0.98] disabled:opacity-50 sm:w-auto"
          >
            {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingId ? 'Değişiklikleri Kaydet' : 'Soruyu Havuza Ekle'}
          </button>
        </div>
      </form>

      {/* Mevcut Soru Listesi */}
      <div className="notebook-card rounded-2xl border border-white/12 p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">
              Yarışma Soru Havuzu ({questions.length} Soru)
            </h3>
            <p className="text-xs text-slate-400">
              Soruların sırasını değiştirebilir, mevcut soruları düzenleyebilir veya çıkarabilirsiniz.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {questions.map((q, index) => (
            <div
              key={q.id}
              className={`rounded-xl border p-3.5 transition ${
                editingId === q.id
                  ? 'border-[#F59E0B] bg-[#F59E0B]/10'
                  : 'border-white/10 bg-[#0E1117]/80 hover:border-white/20'
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      #{index + 1}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getCategoryStyle(
                        q.category
                      )}`}
                    >
                      {q.category}
                    </span>
                    {q.isCustom && (
                      <span className="rounded-md border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2 py-0.5 text-[11px] font-bold text-[#FDE68A]">
                        Özel
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" />
                      {q.duration || defaultDuration}sn
                    </span>
                  </div>
                  <p className="text-sm font-semibold leading-snug text-white">{q.text}</p>
                  <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {(q.options || []).map((opt, oIdx) => {
                      const isRight = Number(q.correctIndex) === oIdx;
                      return (
                        <div
                          key={oIdx}
                          className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs ${
                            isRight
                              ? 'border border-[#22C55E]/40 bg-[#22C55E]/15 font-bold text-[#86EFAC]'
                              : 'bg-white/[0.03] text-slate-400'
                          }`}
                        >
                          <span className="font-mono font-bold">
                            {OPTION_THEMES[oIdx]?.letter})
                          </span>
                          <span className="truncate">{opt}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-end gap-1.5 border-t border-white/8 pt-2.5 sm:flex-col sm:border-t-0 sm:pt-0">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMove(index, -1)}
                      title="Yukarı taşı"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={index === questions.length - 1}
                      onClick={() => handleMove(index, 1)}
                      title="Aşağı taşı"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(q)}
                      title="Düzenle"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#F59E0B] transition hover:bg-[#F59E0B]/15"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(q.id)}
                      title="Sil"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#EF4444] transition hover:bg-[#EF4444]/15"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
