'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Send, X } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { money, variantLabel, type Order, type Product } from '@/lib/types';
import {
  assistantCatalogSelection,
  assistantProductSummary,
  isProductFollowUp,
  matchAssistantProducts,
} from '@/lib/assistant-catalog';
import { mediaPath } from '@/lib/media';
import { whatsappOrderUrl } from '@/lib/whatsapp';
import { useStore } from './store-provider';

type Topic =
  | 'shipping'
  | 'sizes'
  | 'checkout'
  | 'address'
  | 'ingredients'
  | 'order'
  | 'whatsapp'
  | 'about'
  | 'product'
  | 'greeting'
  | 'other';
type ChatReply = {
  topic: Topic;
  message?: string;
  action?: 'order' | 'whatsapp' | 'product';
  orderId?: string;
};
type Entry = {
  author: 'assistant' | 'customer';
  text: string;
  link?: { href: string; label: string };
  productLinks?: { href: string; label: string }[];
  whatsapp?: boolean;
  orderId?: string;
};

const shortcuts = [
  { topic: 'order', label: 'Track my latest order' },
  { topic: 'shipping', label: 'Shipping fees' },
  { topic: 'product', label: 'Explore products' },
] as const;

function readableStatus(status: string) {
  return status.replaceAll('_', ' ').toLowerCase();
}

async function trackOrder(orderId?: string): Promise<Omit<Entry, 'author'>> {
  try {
    const order = orderId
      ? await api<Order>(`orders/${encodeURIComponent(orderId)}`)
      : (await api<Order[]>('orders?limit=1'))[0];

    if (!order) return { text: 'There are no orders on this account yet.' };
    const summary = [
      orderId ? 'Here’s the status of that order.' : 'Here’s your latest order.',
      `Order: ${readableStatus(order.status)}. Payment: ${readableStatus(order.paymentStatus)}. Delivery: ${readableStatus(order.fulfillmentStatus)}.`,
      order.trackingNumber
        ? `Tracking: ${[order.carrier, order.trackingNumber].filter(Boolean).join(' · ')}.`
        : '',
      order.items.length
        ? `Items: ${order.items
            .slice(0, 5)
            .map((item) => `${item.quantity} × ${item.name ?? item.sku} (${variantLabel(item)})`)
            .join(', ')}${order.items.length > 5 ? ' and more' : ''}.`
        : '',
      `Order total: ${money(order.totals.totalPaise)}.`,
      order.totals.pricingMode === 'DEMO' ? 'This is a preview order.' : '',
    ]
      .filter(Boolean)
      .join('\n');
    return {
      text: summary,
      link: { href: `/orders/${order.orderId}`, label: 'View order details' },
      orderId: order.orderId,
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return {
        text: 'Sign in to view your orders.',
        link: { href: '/account?next=/orders', label: 'Sign in' },
      };
    }
    if (error instanceof ApiError && error.status === 404) {
      return {
        text: 'I couldn’t find that order on your account. Check the order ID or look in Your orders.',
        link: { href: '/orders', label: 'Your orders' },
      };
    }
    throw error;
  }
}

export function StoreAssistant({ whatsappNumber }: { whatsappNumber?: string }) {
  const { customer } = useStore();
  return <ChatWidget key={customer?.id ?? 'guest'} whatsappNumber={whatsappNumber} />;
}

function ChatWidget({ whatsappNumber }: { whatsappNumber?: string }) {
  const { cart, customer, products, categories, catalogError } = useStore();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [previousTopic, setPreviousTopic] = useState<Topic>();
  const [previousProduct, setPreviousProduct] = useState<string>();
  const [previousOrder, setPreviousOrder] = useState<string>();
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const inFlight = useRef(false);
  const orderUrl = whatsappOrderUrl(whatsappNumber, cart.items);

  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
  }, [open]);
  useEffect(() => {
    if (open && transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [open, entries, busy]);

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }

  async function send(question: string, topic?: Topic) {
    if (!question.trim() || inFlight.current) return;
    inFlight.current = true;
    setDraft('');
    setBusy(true);
    setEntries((log) => [...log, { author: 'customer', text: question }]);
    let reply: Omit<Entry, 'author'>;
    try {
      const named = topic ? [] : matchAssistantProducts(question, products);
      const selection = assistantCatalogSelection(topic ? '' : question, products, categories);
      const contextProduct =
        !topic && selection.products === products && isProductFollowUp(question)
          ? (products.find(
              (product) => previousTopic === 'product' && product.slug === previousProduct,
            ) ?? products.find((product) => pathname === `/products/${product.slug}`))
          : undefined;
      const answer = await api<ChatReply>('assistant/chat', {
        method: 'POST',
        body: JSON.stringify(
          topic
            ? { topic }
            : {
                question,
                previousTopic,
                productContext: named.length > 0 || Boolean(contextProduct),
              },
        ),
      });
      setPreviousTopic(answer.topic);
      if (answer.action === 'order') {
        const knownOrder =
          previousTopic === 'order' &&
          !topic &&
          !/\b(?:latest|last|most recent|newest)\b/i.test(question)
            ? previousOrder
            : undefined;
        reply = customer
          ? await trackOrder(answer.orderId ?? knownOrder)
          : {
              text: 'Sign in to track an order from your account.',
              link: { href: '/account?next=/orders', label: 'Sign in' },
            };
        setPreviousOrder(reply.orderId);
      } else if (answer.action === 'product') {
        const selected =
          named.length === 1 ? named[0] : named.length === 0 ? contextProduct : undefined;
        if (selected) {
          const details = await api<Product>(`products/${encodeURIComponent(selected.slug)}`);
          setPreviousProduct(details.slug);
          reply = {
            text: assistantProductSummary(details, question),
            link: { href: `/products/${details.slug}`, label: 'View product' },
          };
        } else {
          setPreviousProduct(undefined);
          const budget = question.match(
            /\b(under|below|less than|up to|at most)\s+₹?\s*(\d[\d,]*(?:\.\d{1,2})?)/i,
          );
          const maxPaise = budget ? Number(budget[2].replaceAll(',', '')) * 100 : undefined;
          const inclusive = budget && /^(up to|at most)$/i.test(budget[1]);
          const matches = (named.length > 1 ? named : selection.products).filter(
            (product) =>
              maxPaise === undefined ||
              product.variants.some(
                (v) =>
                  v.inStock && (inclusive ? v.pricePaise <= maxPaise : v.pricePaise < maxPaise),
              ),
          );
          const shopLink =
            selection.category && selection.category.slug !== 'tshirts'
              ? `/shop?category=${encodeURIComponent(selection.category.slug)}`
              : '/shop';
          reply = {
            text: catalogError
              ? 'The catalog is temporarily unavailable. Try again in a moment.'
              : !matches.length
                ? 'I couldn’t find a product matching that request. You can try another category or price.'
                : named.length > 1
                  ? 'I found a few possible matches. Which one did you mean?'
                  : 'Here are a few options. Ask me about any of them for current prices, sizes and availability.',
            productLinks: matches
              .slice(0, 4)
              .map((product) => ({ href: `/products/${product.slug}`, label: product.name })),
            link: { href: shopLink, label: 'Browse products' },
          };
        }
      } else if (answer.action === 'whatsapp') {
        reply = orderUrl
          ? {
              text: 'Open WhatsApp to review and send your order request. Our team will confirm availability and the total.',
              whatsapp: true,
            }
          : {
              text: 'WhatsApp ordering is currently unavailable.',
              link: { href: '/shop', label: 'Browse the collection' },
            };
      } else {
        reply = {
          text: answer.message ?? 'Please try another question.',
          link: answer.topic === 'about' ? { href: '/store/about', label: 'Our story' } : undefined,
        };
      }
    } catch (error) {
      reply = {
        text: error instanceof ApiError ? error.message : 'Something went wrong. Please try again.',
      };
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
    setEntries((log) => [...log, { author: 'assistant', ...reply }]);
  }

  return (
    <div className="store-assistant">
      {open && (
        <section
          className="assistant-panel"
          id="store-assistant-panel"
          aria-labelledby="assistant-title"
          onKeyDown={(event) => {
            if (event.key === 'Escape') close();
          }}
        >
          <header className="assistant-header">
            <img src={mediaPath('brand')} className="assistant-brand" alt="" />
            <h2 id="assistant-title">
              <span>How can I help you?</span>
            </h2>
            <button type="button" onClick={close} aria-label="Close assistant">
              <X size={20} />
            </button>
          </header>
          <div
            ref={transcript}
            className="assistant-transcript"
            role="log"
            aria-label="Conversation"
            tabIndex={0}
          >
            <p className="assistant-message">
              Ask me about products, shipping, WILD INN, or an order.
            </p>
            {entries.map((entry, i) => (
              <div key={i} className={`assistant-message ${entry.author}`}>
                <span className="sr-only">
                  {entry.author === 'customer' ? 'You: ' : 'Assistant: '}
                </span>
                <div>{entry.text}</div>
                {entry.productLinks?.length ? (
                  <ul className="assistant-product-links">
                    {entry.productLinks.map((link) => (
                      <li key={link.href}>
                        <Link onClick={close} href={link.href}>
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {entry.link && (
                  <Link onClick={close} href={entry.link.href}>
                    {entry.link.label}
                  </Link>
                )}
                {entry.whatsapp && orderUrl && (
                  <a href={orderUrl} target="_blank" rel="noopener noreferrer">
                    Open WhatsApp <ArrowUpRight size={14} />
                  </a>
                )}
              </div>
            ))}
            {busy && <p className="assistant-message">Checking…</p>}
          </div>
          <div className="assistant-shortcuts">
            {shortcuts.map(({ topic, label }) => (
              <button
                key={topic}
                type="button"
                disabled={busy}
                onClick={() => void send(label, topic)}
              >
                {label}
              </button>
            ))}
            {orderUrl && (
              <a href={orderUrl} target="_blank" rel="noopener noreferrer">
                Order via WhatsApp <ArrowUpRight size={13} />
              </a>
            )}
          </div>
          <form
            className="assistant-form"
            onSubmit={(event) => {
              event.preventDefault();
              void send(draft);
            }}
          >
            <input
              ref={input}
              aria-label="Ask the assistant"
              placeholder="Type your question"
              value={draft}
              maxLength={500}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button type="submit" disabled={busy || !draft.trim()} aria-label="Send message">
              <Send size={18} />
            </button>
          </form>
        </section>
      )}
      <button
        className="assistant-launcher"
        ref={launcher}
        type="button"
        aria-label={open ? 'Close chat' : 'Open WILD INN assistant'}
        aria-expanded={open}
        aria-controls={open ? 'store-assistant-panel' : undefined}
        onClick={() => (open ? close() : setOpen(true))}
      >
        {open ? (
          <X size={22} aria-hidden="true" />
        ) : (
          <img src={mediaPath('brand')} className="assistant-brand" alt="" />
        )}
      </button>
    </div>
  );
}
