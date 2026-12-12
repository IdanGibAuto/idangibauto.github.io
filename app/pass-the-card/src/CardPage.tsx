// The card page (/pass-the-card/card/#<id>): read and sign a card, organise it,
// or open it as the recipient. The built HTML shows "Opening the card…"; the
// card itself is fetched in the browser, because its code is in the # part of
// the link, which never reaches a server.
//
// The card stands on a stage (scene/PopupStage.tsx): a 3D pop-up card that opens
// with paper confetti. Under it, the inside page: a sheet of paper with the
// title, the messages in everyone's handwriting, and a spot to write your own.
import { useCallback, useEffect, useState, type CSSProperties, type FormEvent } from 'react';
import {
  CopyIcon,
  GiftIcon,
  LockIcon,
  MailIcon,
  PageShell,
  PenIcon,
  PrinterIcon,
  ShareIcon,
  UnlockIcon,
} from '../../src/ui';
import {
  COLORS,
  FONTS,
  LIMITS,
  countChars,
  errorText,
  formatDate,
  known,
  manageUrl,
  occasionOf,
  openUrl,
  parseHash,
  signUrl,
  signedCount,
} from './lib';
import { ideasFor } from './occasions';
import { PopupStage } from './scene/PopupStage';
import { APP, ApiError, BASE, api, copyText, coreAction, store, toast, track } from './shared';

interface Card {
  id: string;
  occasion: string;
  cover: string;
  title: string;
  note: string;
  locked: boolean;
  createdAt: number;
  expiresAt: number;
}

interface Message {
  id: string;
  body: string;
  font: string;
  color: string;
  createdAt: number;
}

interface Loaded {
  card: Card;
  messages: Message[];
  canManage: boolean;
  manageKey: string | null;
  view: 'sign' | 'open';
  justCreated: boolean;
}

type Screen =
  | { kind: 'loading' }
  | { kind: 'notice'; title: string; text: string; retry: boolean }
  | { kind: 'card'; data: Loaded; load: number };

const code = (e: unknown): string => (e instanceof ApiError ? e.code : 'unavailable');

let loads = 0;

function Loading() {
  return (
    <div className="pop-stage pop-waiting is-loading" style={{ '--cloth': '#2a2f45', '--room': '#0c0e16' } as CSSProperties}>
      <p data-loading className="pop-over pop-center flex items-center justify-center gap-3 text-white/85">
        <span className="loading loading-spinner loading-md" aria-hidden="true" />
        Opening the card…
      </p>
    </div>
  );
}

function Notice({ title, text, onRetry }: { title: string; text: string; onRetry?: () => void }) {
  return (
    <section className="container-page mx-auto max-w-lg py-20 text-center">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-3 text-base-content/75">{text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {onRetry && (
          <button className="btn btn-primary rounded-full px-6" type="button" onClick={onRetry}>
            Try again
          </button>
        )}
        <a className="btn rounded-full px-6" href={BASE}>
          Start a new card
        </a>
      </div>
    </section>
  );
}

/** Everything below the header: loads the card named in the link, then shows it. */
export function CardApp() {
  const [screen, setScreen] = useState<Screen>({ kind: 'loading' });

  const start = useCallback(async () => {
    const route = parseHash(location.hash);
    if (!route) {
      setScreen({
        kind: 'notice',
        title: 'No card here',
        text: 'This link is missing its card code. Check that the whole link was copied.',
        retry: false,
      });
      return;
    }
    if (route.manageKey) {
      // Remember the organiser on this device, then show the safe link in the
      // address bar so the private one isn't passed around by accident.
      store.setManage(route.id, route.manageKey);
      history.replaceState(null, '', `#${route.id}`);
    }
    const manageKey = store.keys(route.id).manage ?? null;
    setScreen({ kind: 'loading' });
    try {
      const data = await api<{ card: Card; messages: Message[]; canManage: boolean }>('GET', `/cards/${route.id}`, {
        key: manageKey,
      });
      let justCreated = false;
      try {
        justCreated = sessionStorage.getItem('ptc.created') === route.id;
        if (justCreated) sessionStorage.removeItem('ptc.created');
      } catch {
        // Ignore.
      }
      document.title = `${data.card.title} · Pass the Card`;
      setScreen({
        kind: 'card',
        load: ++loads,
        data: {
          card: data.card,
          messages: data.messages,
          canManage: data.canManage,
          manageKey: data.canManage ? manageKey : null,
          view: route.view,
          justCreated,
        },
      });
    } catch (e) {
      if (code(e) === 'not_found') {
        store.forget(route.id);
        setScreen({ kind: 'notice', title: 'This card is gone', text: errorText('not_found'), retry: false });
      } else {
        setScreen({ kind: 'notice', title: "Can't open the card right now", text: errorText(code(e)), retry: true });
      }
    }
  }, []);

  useEffect(() => {
    void start();
    const onHash = () => void start();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [start]);

  if (screen.kind === 'loading') return <Loading />;
  if (screen.kind === 'notice') {
    return <Notice title={screen.title} text={screen.text} onRetry={screen.retry ? () => void start() : undefined} />;
  }
  return (
    <CardView
      key={screen.load}
      initial={screen.data}
      onDeleted={() =>
        setScreen({
          kind: 'notice',
          title: 'Card deleted',
          text: 'The card and all its messages have been deleted from the server.',
          retry: false,
        })
      }
    />
  );
}

// Radio buttons that look like chips (handwriting and ink).
const CHIP =
  'btn h-10 gap-2 rounded-full border-base-300 bg-base-100 px-3.5 text-sm font-medium shadow-none peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary';

function CardView({ initial, onDeleted }: { initial: Loaded; onDeleted: () => void }) {
  const { canManage, manageKey, view, justCreated } = initial;
  const [card, setCard] = useState(initial.card);
  const [messages, setMessages] = useState(initial.messages);
  // The recipient opens the card (opened); the stage plays the opening (standing).
  const [opened, setOpened] = useState(false);
  const [standing, setStanding] = useState(false);
  const [signed, setSigned] = useState(false);
  const [writing, setWriting] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState({ body: '', font: FONTS[0].id as string, color: COLORS[0].id as string });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  // An element to move keyboard focus to after the next render.
  const [focus, setFocus] = useState<'body' | 'thanks' | 'messages' | null>(null);

  useEffect(() => {
    if (!focus) return;
    const el = document.getElementById(focus);
    // The opened card's cover stays in view; a screen reader still starts at the messages.
    el?.focus({ preventScroll: focus === 'messages' });
    if (focus === 'body') el?.scrollIntoView?.({ block: 'center' });
    setFocus(null);
  }, [focus]);

  const waiting = view === 'open' && !opened;

  function openIt(): void {
    if (standing) return;
    // An organiser previewing the recipient's link isn't the recipient.
    if (!canManage) track('card-open');
    setStanding(true);
  }
  const edits = store.keys(card.id).edits;

  // ---- Actions ----

  async function shareSignLink(native: boolean): Promise<void> {
    const url = signUrl(location.origin, card.id);
    if (native) {
      try {
        await navigator.share({ title: card.title, text: `Sign the card: ${card.title}`, url });
      } catch {
        return; // Cancelled.
      }
    } else if (await copyText(url)) {
      toast('Link copied. Paste it in your group chat or email.');
    } else {
      toast('Copying failed. Select the link and copy it by hand.');
      return;
    }
    track('card-share');
    // For an organiser, the core action is making a card and passing its link on.
    if (canManage) coreAction();
  }

  async function copyRecipientLink(): Promise<void> {
    if (await copyText(openUrl(location.origin, card.id))) {
      toast("Recipient's link copied. Send it to the person the card is for.");
      track('card-give');
    }
  }

  async function copyManageLink(): Promise<void> {
    if (!manageKey) return;
    if (await copyText(manageUrl(location.origin, card.id, manageKey))) {
      toast('Private organiser link copied. Keep it to yourself.');
    }
  }

  async function toggleLock(): Promise<void> {
    if (!manageKey) return;
    const locked = !card.locked;
    try {
      await api('PUT', `/cards/${card.id}`, { body: { locked }, key: manageKey });
      setCard((c) => ({ ...c, locked }));
      toast(locked ? 'Card closed: no new messages.' : 'Card open for signing again.');
    } catch (e) {
      toast(errorText(code(e)));
    }
  }

  async function deleteCard(): Promise<void> {
    if (!manageKey) return;
    if (!confirm('Delete this card and all its messages for everyone? This cannot be undone.')) return;
    try {
      await api('DELETE', `/cards/${card.id}`, { key: manageKey });
      store.forget(card.id);
      onDeleted();
    } catch (e) {
      toast(errorText(code(e)));
    }
  }

  function cancelEdit(): void {
    setEditing(null);
    setFormError('');
    setDraft((d) => ({ ...d, body: '' }));
    setWriting(!signed);
  }

  async function removeMessage(message: Message): Promise<void> {
    const own = store.keys(card.id).edits[message.id];
    const key = own ?? manageKey;
    if (!key) return;
    if (!confirm(own ? 'Delete your message?' : 'Remove this message from the card?')) return;
    try {
      await api('DELETE', `/cards/${card.id}/messages/${message.id}`, { key });
      store.dropEdit(card.id, message.id);
      setMessages((list) => list.filter((m) => m.id !== message.id));
      if (editing === message.id) cancelEdit();
      toast('Message removed.');
    } catch (e) {
      toast(errorText(code(e)));
    }
  }

  function startEdit(message: Message): void {
    setEditing(message.id);
    setWriting(true);
    setFormError('');
    setDraft({ body: message.body, font: known(FONTS, message.font), color: known(COLORS, message.color) });
    setFocus('body');
  }

  // "Need an idea?": puts a ready message for this occasion in the writing box.
  // It skips messages already on the card, and never replaces what someone typed.
  const ideas = ideasFor(card.occasion).filter((idea) => !messages.some((m) => m.body.trim() === idea));
  const canSuggest = !editing && ideas.length > 0 && (draft.body.trim() === '' || ideasFor(card.occasion).includes(draft.body));

  function suggest(): void {
    // Start anywhere in the list, so two signers don't get the same first idea.
    const at = ideas.indexOf(draft.body);
    const next = at < 0 ? Math.floor(Math.random() * ideas.length) : (at + 1) % ideas.length;
    setDraft((d) => ({ ...d, body: ideas[next] }));
    setFormError('');
    if (at < 0) track('pass-the-card/idea-use');
  }

  async function submitMessage(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (busy) return;
    const body = draft.body.trim();
    if (!body) {
      setFormError('Write a few words first.');
      setFocus('body');
      return;
    }
    if (countChars(body) > LIMITS.body) {
      setFormError(`Please keep it under ${LIMITS.body} characters.`);
      return;
    }
    setBusy(true);
    setFormError('');
    const payload = { body, font: draft.font, color: draft.color };
    try {
      if (editing) {
        const id = editing;
        const saved = await api<Message>('PUT', `/cards/${card.id}/messages/${id}`, {
          body: payload,
          key: store.keys(card.id).edits[id],
        });
        setMessages((list) => list.map((m) => (m.id === id ? { ...m, ...payload, body: saved.body ?? body } : m)));
        setEditing(null);
        setDraft((d) => ({ ...d, body: '' }));
        setWriting(!signed);
        if (signed) setFocus('thanks');
        toast('Your message was updated.');
      } else {
        const saved = await api<Message & { editKey: string }>('POST', `/cards/${card.id}/messages`, { body: payload });
        store.setEdit(card.id, saved.id, saved.editKey);
        setMessages((list) => [
          ...list,
          { id: saved.id, body: saved.body, font: saved.font, color: saved.color, createdAt: saved.createdAt },
        ]);
        setDraft((d) => ({ ...d, body: '' }));
        setSigned(true);
        setWriting(false);
        setFocus('thanks');
        track('card-sign');
        coreAction();
      }
    } catch (e) {
      setFormError(errorText(code(e)));
      if (code(e) === 'locked') setCard((c) => ({ ...c, locked: true }));
    }
    setBusy(false);
  }

  // ---- Rendering. User text only ever goes in as text, never as HTML. ----

  const organiser = canManage && view === 'sign' && (
    <section
      className="organiser no-print mb-6 rounded-box border border-base-300 bg-base-100 p-5 shadow-xl sm:p-6"
      aria-labelledby="org-title"
    >
      <h2 id="org-title" className="text-xl font-bold sm:text-2xl">
        {justCreated ? 'Your card is ready. Now pass it around!' : "You're the organiser of this card"}
      </h2>
      <p className="mt-1 text-base-content/75">
        Send this link to everyone who should sign. They need no account and no app.
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          className="linkbox input w-full min-w-0 flex-1 bg-base-100"
          type="text"
          readOnly
          value={signUrl(location.origin, card.id)}
          aria-label="Link for signing the card"
          onFocus={(e) => e.target.select()}
        />
        <div className="flex gap-2">
          <button className="btn btn-primary flex-1 rounded-full px-5" type="button" onClick={() => void shareSignLink(false)}>
            <CopyIcon className="size-4" />
            Copy link
          </button>
          {typeof navigator.share === 'function' && (
            <button className="btn flex-1 rounded-full px-5" type="button" onClick={() => void shareSignLink(true)}>
              <ShareIcon className="size-4" />
              Share…
            </button>
          )}
        </div>
      </div>
      <h3 className="mt-6 font-semibold">When everyone has signed</h3>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button className="btn btn-sm rounded-full" type="button" onClick={() => void copyRecipientLink()}>
          <GiftIcon className="size-4" />
          Copy the recipient's link
        </button>
        <a className="btn btn-sm rounded-full" href={openUrl(location.origin, card.id)} target="_blank" rel="noopener">
          <MailIcon className="size-4" />
          See what they'll get
        </a>
        <button className="btn btn-sm rounded-full" type="button" onClick={() => window.print()}>
          <PrinterIcon className="size-4" />
          Print
        </button>
        <button className="btn btn-sm rounded-full" type="button" onClick={() => void toggleLock()}>
          {card.locked ? <UnlockIcon className="size-4" /> : <LockIcon className="size-4" />}
          {card.locked ? 'Reopen for signing' : 'Close for signing'}
        </button>
      </div>
      <p className="mt-5 text-sm text-base-content/70">
        The recipient's link opens like a card, without the signing box. This device remembers that you're the
        organiser. To manage the card from another device,{' '}
        <button className="link link-primary font-medium" type="button" onClick={() => void copyManageLink()}>
          copy your private organiser link
        </button>{' '}
        and keep it to yourself. You can also{' '}
        <button className="link font-medium text-error" type="button" onClick={() => void deleteCard()}>
          delete the card
        </button>
        .
      </p>
    </section>
  );

  // ---- The stage: the card itself ----

  const occasion = occasionOf(card.occasion);
  const stage = (
    <PopupStage
      occasion={card.occasion}
      cover={card.cover}
      title={card.title}
      open={standing}
      burst
      label={`The card: a pop-up ${occasion.label.toLowerCase()} card that says ${card.title}`}
      className={`no-print ${view === 'open' ? 'pop-waiting' : ''}`}
      inset={waiting ? 190 : 64}
      onReady={() => {
        // A signer's card opens by itself; the recipient opens theirs.
        if (view === 'sign') setStanding(true);
      }}
      onOpened={() => {
        if (view === 'open') {
          setOpened(true);
          setFocus('messages');
        }
      }}
    >
      {waiting ? (
        <div className="pop-over pop-bottom">
          <h1 className="pop-heading">A card for you</h1>
          {messages.length > 0 && <p className="pop-sub">{signedCount(messages.length)} inside.</p>}
          <p className="stage-action mt-5">
            <button
              className="btn btn-lg rounded-full border-0 bg-white px-8 text-[#1d2433] shadow-xl hover:bg-white/90"
              type="button"
              disabled={standing}
              onClick={openIt}
            >
              Open your card
            </button>
          </p>
        </div>
      ) : (
        <div className="pop-over pop-corner">
          <a className="pop-chip" href="#inside">
            {view === 'open' ? 'Read the messages' : card.locked ? 'Read the messages' : 'Add your message'}
            <span aria-hidden="true">↓</span>
          </a>
        </div>
      )}
    </PopupStage>
  );

  if (waiting) return <div className="view-open">{stage}</div>;

  const head = (
    <header className="sheet-head">
      <p className="sheet-kicker">{occasion.label === 'Something else' ? 'A card for you' : `${occasion.label} card`}</p>
      <h1 className="cover-title" dir="auto">
        {card.title}
      </h1>
      {card.note && view === 'sign' && (
        <p className="cover-note" dir="auto">
          {card.note}
        </p>
      )}
      <p className="cover-count">
        {card.locked && view === 'sign'
          ? `${signedCount(messages.length)}, closed for signing`
          : signedCount(messages.length)}
      </p>
    </header>
  );

  const list =
    messages.length > 0 ? (
      <ol className="messages" id="messages" tabIndex={-1} aria-label="Messages on the card">
        {messages.map((m, i) => {
          const own = Boolean(edits[m.id]);
          return (
            <li
              key={m.id}
              className={`msg hand-${known(FONTS, m.font)} ink-${known(COLORS, m.color)} tilt-${i % 4}`}
              style={{ '--i': Math.min(i, 20) } as CSSProperties}
            >
              <p className="msg-body" dir="auto">
                {m.body}
              </p>
              {view === 'sign' && (own || canManage) && (
                <div className="msg-actions no-print">
                  {own && <span className="tag">Yours</span>}
                  {own && !card.locked && (
                    <button className="msg-link" type="button" onClick={() => startEdit(m)}>
                      Edit
                    </button>
                  )}
                  <button className="msg-link danger" type="button" onClick={() => void removeMessage(m)}>
                    {own ? 'Delete' : 'Remove'}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    ) : view === 'sign' && !card.locked ? (
      <p className="sheet-empty">Nobody has signed yet. Be the first!</p>
    ) : null;

  const signForm = (
    <section className="sign no-print" aria-labelledby="sign-title">
      <h2 id="sign-title" className="sign-title">
        {editing ? 'Edit your message' : 'Your message'}
      </h2>
      <form noValidate onSubmit={(e) => void submitMessage(e)}>
        <label htmlFor="body" className="sr-only">
          Write your message and sign off however you like
        </label>
        <textarea
          id="body"
          className={`write-box hand-${draft.font} ink-${draft.color}`}
          rows={4}
          maxLength={LIMITS.body}
          dir="auto"
          value={draft.body}
          placeholder="Write here, and sign off however you like…"
          onChange={(e) => {
            const body = e.target.value;
            setDraft((d) => ({ ...d, body }));
          }}
        />
        <div className="write-meta">
          {canSuggest ? (
            <button id="idea" type="button" className="write-idea" onClick={suggest}>
              {draft.body.trim() ? 'Another idea' : 'Need an idea?'}
            </button>
          ) : (
            <span>Everyone with the link can read it.</span>
          )}
          <span className="whitespace-nowrap tabular-nums">
            {countChars(draft.body)} / {LIMITS.body}
          </span>
        </div>

        <div className="write-tools">
          <fieldset>
            <legend className="write-legend">Handwriting</legend>
            <div className="flex flex-wrap gap-1.5">
              {FONTS.map((o) => (
                <label key={o.id} className="cursor-pointer" title={o.label}>
                  <input
                    type="radio"
                    name="font"
                    value={o.id}
                    checked={draft.font === o.id}
                    onChange={() => setDraft((d) => ({ ...d, font: o.id }))}
                    className="peer sr-only"
                  />
                  <span className={`${CHIP} hand-chip hand-${o.id}`}>{o.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="write-legend">Ink</legend>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((o) => (
                <label key={o.id} className="cursor-pointer" title={o.label}>
                  <input
                    type="radio"
                    name="color"
                    value={o.id}
                    checked={draft.color === o.id}
                    onChange={() => setDraft((d) => ({ ...d, color: o.id }))}
                    className="peer sr-only"
                  />
                  <span className={`ink-swatch ink-${o.id}`} aria-hidden="true" />
                  <span className="sr-only">{o.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <p className="form-error mt-4 text-sm font-semibold text-error empty:hidden" role="alert">
          {formError}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button className="btn btn-primary btn-lg rounded-full px-8" type="submit" disabled={busy}>
            {busy && <span className="loading loading-spinner loading-sm" aria-hidden="true" />}
            {busy ? 'Saving…' : editing ? 'Save changes' : 'Sign the card'}
          </button>
          {(editing || signed) && (
            <button className="btn btn-ghost btn-lg rounded-full" type="button" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );

  const thanks = (
    <section className="thanks no-print outline-none" id="thanks" tabIndex={-1} aria-labelledby="thanks-title">
      <h2 id="thanks-title" className="sign-title">
        Signed. Thank you!
      </h2>
      <p className="mt-1">
        Your message is on the card. You can edit or delete it from this device. Know someone who should sign too? Send
        them the link.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn btn-primary rounded-full px-5" type="button" onClick={() => void shareSignLink(false)}>
          <CopyIcon className="size-4" />
          Copy the card's link
        </button>
        <button
          className="write-another btn rounded-full px-5"
          type="button"
          onClick={() => {
            setWriting(true);
            setFocus('body');
          }}
        >
          <PenIcon className="size-4" />
          Write another message
        </button>
      </div>
      <p className="mt-4 text-sm opacity-75">
        Need a card for someone else?{' '}
        <a className="link-text" href={BASE}>
          Start your own, free
        </a>
        .
      </p>
    </section>
  );

  return (
    <div className={view === 'open' ? 'view-open' : 'view-sign'}>
      {stage}
      <div className="container-page relative z-10 -mt-12 max-w-4xl sm:-mt-16">
        {organiser}
        <article className="sheet" id="inside" data-theme="idangibauto" aria-label="Inside the card">
          {head}
          {list}
          {view === 'sign' &&
            (card.locked && !editing ? (
              <p className="sheet-empty">{errorText('locked')}</p>
            ) : writing || editing ? (
              signForm
            ) : (
              thanks
            ))}
        </article>
        <p className="card-foot mt-8 text-center text-sm text-base-content/70">
          This card and its messages are kept until {formatDate(card.expiresAt)}, then deleted.{' '}
          <span className="no-print">
            Made with Pass the Card:{' '}
            <a className="link-text" href={BASE}>
              start your own free group card
            </a>
            .
          </span>
        </p>
      </div>
    </div>
  );
}

export default function CardPage() {
  return (
    <PageShell app={APP}>
      <CardApp />
    </PageShell>
  );
}
