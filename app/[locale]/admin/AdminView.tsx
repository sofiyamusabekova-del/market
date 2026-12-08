'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Locale } from '@/lib/i18n';
import styles from './admin.module.css';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import {
  Package,
  ShoppingCart,
  FolderTree,
  FileText,
  Plus,
  Trash2,
  Wallet,
  AlertTriangle,
  X,
  Search,
  ArrowLeft,
} from 'lucide-react';

interface AdminViewProps {
  locale: Locale;
  initialData: any;
}

type Tab = 'orders' | 'products' | 'categories' | 'audit';

const ORDER_STATUSES = ['PENDING', 'PROCESSING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const;

const STATUS_LABEL: Record<string, { ru: string; en: string }> = {
  ALL: { ru: 'Все', en: 'All' },
  PENDING: { ru: 'Ожидает', en: 'Pending' },
  PROCESSING: { ru: 'В обработке', en: 'Processing' },
  PAID: { ru: 'Оплачен', en: 'Paid' },
  SHIPPED: { ru: 'Отправлен', en: 'Shipped' },
  DELIVERED: { ru: 'Доставлен', en: 'Delivered' },
  CANCELLED: { ru: 'Отменён', en: 'Cancelled' },
};

export const AdminView: React.FC<AdminViewProps> = ({ locale, initialData }) => {
  const ru = locale === 'ru';
  const [activeTab, setActiveTab] = useState<Tab>('orders');
  const [data, setData] = useState(initialData);
  const [orderFilter, setOrderFilter] = useState('ALL');
  const [productSearch, setProductSearch] = useState('');
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  // New product modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newTitleRu, setNewTitleRu] = useState('');
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newStock, setNewStock] = useState('10');
  const [newCategory, setNewCategory] = useState(initialData.categories?.[0]?.slug ?? 'smartphones');
  // No default photo: a stock iPhone shot would end up on whatever product is created
  const [newImage, setNewImage] = useState('');

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(id);
  }, [notice]);

  useEffect(() => {
    if (!showAddModal) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setShowAddModal(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAddModal]);

  const fail = () => setNotice({ kind: 'error', text: ru ? 'Не удалось сохранить изменения. Попробуйте ещё раз.' : 'Could not save changes. Please try again.' });

  const postAdmin = (body: unknown) =>
    fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const res = await postAdmin({ action: 'UPDATE_ORDER_STATUS', orderId, status: newStatus });
      if (!res.ok) return fail();
      setData((prev: any) => ({
        ...prev,
        orders: prev.orders.map((o: any) =>
          o.id === orderId || o.orderNumber === orderId ? { ...o, status: newStatus } : o
        ),
      }));
      setNotice({ kind: 'ok', text: ru ? 'Статус заказа обновлён' : 'Order status updated' });
    } catch {
      fail();
    }
  };

  const handleDeleteProduct = async (slug: string) => {
    if (!confirm(ru ? 'Удалить этот товар?' : 'Delete this product?')) return;
    try {
      const res = await postAdmin({ action: 'DELETE_PRODUCT', slug });
      if (!res.ok) return fail();
      setData((prev: any) => ({
        ...prev,
        products: prev.products.filter((p: any) => p.slug !== slug),
      }));
      setNotice({ kind: 'ok', text: ru ? 'Товар удалён' : 'Product deleted' });
    } catch {
      fail();
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = newTitleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const productPayload = {
      id: `prod-${Date.now()}`,
      slug,
      title: { ru: newTitleRu, en: newTitleEn },
      price: Number(newPrice),
      stockCount: Number(newStock),
      inStock: Number(newStock) > 0,
      categorySlug: newCategory,
      images: newImage.trim() ? [newImage.trim()] : [],
      attributes: [],
      description: { ru: 'Официальная сертифицированная продукция с гарантией.', en: 'Official certified products.' },
    };

    setSaving(true);
    try {
      const res = await postAdmin({ action: 'SAVE_PRODUCT', product: productPayload });
      if (!res.ok) {
        setNotice({ kind: 'error', text: ru ? 'Не удалось сохранить товар: проверьте данные' : 'Failed to save product: check the data' });
        return;
      }
      setData((prev: any) => ({ ...prev, products: [productPayload, ...prev.products] }));
      setShowAddModal(false);
      setNewTitleRu('');
      setNewTitleEn('');
      setNewPrice('');
      setNotice({ kind: 'ok', text: ru ? 'Товар создан' : 'Product created' });
    } catch {
      fail();
    } finally {
      setSaving(false);
    }
  };

  const filteredOrders = data.orders.filter((o: any) => orderFilter === 'ALL' || o.status === orderFilter);

  const filteredProducts = data.products.filter((p: any) => {
    if (!productSearch) return true;
    const q = productSearch.toLowerCase();
    return p.title.ru.toLowerCase().includes(q) || p.title.en.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
  });

  const categoryName = (slug: string) =>
    data.categories.find((c: any) => c.slug === slug)?.name?.[locale] ?? slug;

  const tabs: { id: Tab; icon: React.ElementType; label: string; count?: number }[] = [
    { id: 'orders', icon: ShoppingCart, label: ru ? 'Заказы' : 'Orders', count: data.orders.length },
    { id: 'products', icon: Package, label: ru ? 'Товары' : 'Products', count: data.products.length },
    { id: 'categories', icon: FolderTree, label: ru ? 'Категории' : 'Categories', count: data.categories.length },
    { id: 'audit', icon: FileText, label: ru ? 'Журнал' : 'Audit log' },
  ];
  const activeLabel = tabs.find((t) => t.id === activeTab)?.label;

  const stats = [
    { icon: Wallet, label: ru ? 'Оборот' : 'Revenue', value: <Price amount={data.stats.totalRevenue} locale={locale} size="md" /> },
    { icon: ShoppingCart, label: ru ? 'Заказов' : 'Orders', value: data.stats.totalOrders },
    { icon: Package, label: ru ? 'Товаров в каталоге' : 'Products', value: data.stats.totalProducts },
    { icon: AlertTriangle, label: ru ? 'Заканчиваются' : 'Low stock', value: data.stats.lowStockCount, warn: data.stats.lowStockCount > 0 },
  ];

  return (
    <div className={`container ${styles.adminContainer}`}>
      <div className={styles.shell}>
        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <div className={styles.brand}>
            <span className={styles.brandMark}>VOLT</span>STORE
            <span className={styles.brandTag}>Admin</span>
          </div>
          <nav className={styles.tabsNav} aria-label={ru ? 'Разделы админки' : 'Admin sections'}>
            {tabs.map(({ id, icon: Icon, label, count }) => (
              <button
                key={id}
                type="button"
                className={`${styles.tabBtn} ${activeTab === id ? styles.tabBtnActive : ''}`}
                onClick={() => setActiveTab(id)}
                aria-current={activeTab === id ? 'page' : undefined}
              >
                <Icon size={18} strokeWidth={1.75} />
                <span>{label}</span>
                {count !== undefined && <span className={styles.tabCount}>{count}</span>}
              </button>
            ))}
          </nav>
          <Link href={`/${locale}`} className={styles.backLink}>
            <ArrowLeft size={16} />
            {ru ? 'На сайт' : 'Back to store'}
          </Link>
        </aside>

        {/* Main */}
        <div className={styles.main}>
          <header className={styles.topBar}>
            <div>
              <span className="eyebrow">{ru ? 'Панель управления' : 'Dashboard'}</span>
              <h1 className={styles.pageTitle}>{activeLabel}</h1>
            </div>
            {activeTab === 'products' && (
              <Button variant="primary" size="md" onClick={() => setShowAddModal(true)}>
                <Plus size={18} />
                <span>{ru ? 'Добавить товар' : 'Add product'}</span>
              </Button>
            )}
          </header>

          {notice && (
            <div className={`${styles.notice} ${notice.kind === 'error' ? styles.noticeError : ''}`} role="status">
              {notice.text}
              <button type="button" onClick={() => setNotice(null)} aria-label={ru ? 'Закрыть' : 'Dismiss'}>
                <X size={16} />
              </button>
            </div>
          )}

          <div className={styles.statsGrid}>
            {stats.map(({ icon: Icon, label, value, warn }) => (
              <div key={label} className={styles.statCard}>
                <div className={`${styles.statIcon} ${warn ? styles.statWarn : ''}`}>
                  <Icon size={20} strokeWidth={1.75} />
                </div>
                <div className={styles.statLabel}>{label}</div>
                <div className={styles.statValue}>{value}</div>
              </div>
            ))}
          </div>

          {/* Orders */}
          {activeTab === 'orders' && (
            <section className={styles.tableCard}>
              <div className={styles.tableHeaderRow}>
                <div className={styles.chips} role="group" aria-label={ru ? 'Фильтр по статусу' : 'Filter by status'}>
                  {['ALL', ...ORDER_STATUSES].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderFilter(st)}
                      className={`${styles.chip} ${orderFilter === st ? styles.chipActive : ''}`}
                      aria-pressed={orderFilter === st}
                    >
                      {STATUS_LABEL[st][locale]}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <p className={styles.emptyRow}>{ru ? 'Заказов с таким статусом нет.' : 'No orders with this status.'}</p>
              ) : (
                <div className={styles.tableScroll}>
                  <table className={styles.adminTable}>
                    <thead>
                      <tr>
                        <th>{ru ? 'Номер' : 'Order'}</th>
                        <th>{ru ? 'Покупатель' : 'Customer'}</th>
                        <th>{ru ? 'Доставка' : 'Delivery'}</th>
                        <th>{ru ? 'Сумма' : 'Total'}</th>
                        <th>{ru ? 'Статус' : 'Status'}</th>
                        <th>{ru ? 'Дата' : 'Date'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((ord: any) => (
                        <tr key={ord.id || ord.orderNumber}>
                          <td className={styles.mono}>{ord.orderNumber}</td>
                          <td>
                            <div className={styles.strong}>{ord.customerName}</div>
                            <div className={styles.sub}>{ord.customerPhone}</div>
                          </td>
                          <td>
                            <div>{ord.city}</div>
                            <div className={styles.sub}>{ord.deliveryMethod}</div>
                          </td>
                          <td className={styles.nowrap}>
                            <Price amount={ord.total} locale={locale} size="sm" />
                          </td>
                          <td>
                            <select
                              className={`${styles.statusSelect} ${styles['status' + ord.status] ?? ''}`}
                              value={ord.status}
                              onChange={(e) => handleStatusChange(ord.id || ord.orderNumber, e.target.value)}
                              aria-label={`${ru ? 'Статус заказа' : 'Order status'} ${ord.orderNumber}`}
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {STATUS_LABEL[st][locale]}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className={`${styles.sub} ${styles.nowrap}`}>
                            {new Date(ord.createdAt).toLocaleDateString(ru ? 'ru-RU' : 'en-GB')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* Products */}
          {activeTab === 'products' && (
            <section className={styles.tableCard}>
              <div className={styles.tableHeaderRow}>
                <label className={styles.search}>
                  <Search size={17} />
                  <input
                    type="search"
                    placeholder={ru ? 'Поиск по названию или slug' : 'Search by name or slug'}
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    aria-label={ru ? 'Поиск товаров' : 'Search products'}
                  />
                </label>
                <span className={styles.sub}>
                  {filteredProducts.length} {ru ? 'из' : 'of'} {data.products.length}
                </span>
              </div>

              <div className={styles.tableScroll}>
                <table className={styles.adminTable}>
                  <thead>
                    <tr>
                      <th>{ru ? 'Товар' : 'Product'}</th>
                      <th>{ru ? 'Категория' : 'Category'}</th>
                      <th>{ru ? 'Цена' : 'Price'}</th>
                      <th>{ru ? 'Остаток' : 'Stock'}</th>
                      <th aria-label={ru ? 'Действия' : 'Actions'} />
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p: any) => (
                      <tr key={p.slug}>
                        <td>
                          <div className={styles.productCell}>
                            <img src={p.images[0]} alt="" className={styles.productRowImg} />
                            <div>
                              <div className={styles.strong}>{p.title[locale] || p.title.ru}</div>
                              <div className={styles.sub}>{p.slug}</div>
                            </div>
                          </div>
                        </td>
                        <td>{categoryName(p.categorySlug)}</td>
                        <td className={styles.nowrap}>
                          <Price amount={p.price} locale={locale} size="sm" />
                        </td>
                        <td>
                          <span className={`${styles.badgeStock} ${p.stockCount <= 5 ? styles.badgeLowStock : styles.badgeInStock}`}>
                            {p.stockCount} {ru ? 'шт.' : 'pcs'}
                          </span>
                        </td>
                        <td className={styles.actionsCell}>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.slug)}
                            className={styles.iconDanger}
                            aria-label={`${ru ? 'Удалить' : 'Delete'}: ${p.title[locale] || p.title.ru}`}
                            title={ru ? 'Удалить товар' : 'Delete product'}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Categories */}
          {activeTab === 'categories' && (
            <section className={styles.tableCard}>
              <div className={styles.tableScroll}>
                <table className={styles.adminTable}>
                  <thead>
                    <tr>
                      <th>Slug</th>
                      <th>{ru ? 'Название (RU)' : 'Name (RU)'}</th>
                      <th>{ru ? 'Название (EN)' : 'Name (EN)'}</th>
                      <th>{ru ? 'Иконка' : 'Icon'}</th>
                      <th>{ru ? 'Товаров' : 'Items'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.categories.map((c: any) => (
                      <tr key={c.id}>
                        <td className={styles.mono}>{c.slug}</td>
                        <td className={styles.strong}>{c.name.ru}</td>
                        <td>{c.name.en}</td>
                        <td className={styles.sub}>{c.iconName}</td>
                        <td>{c.itemCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Audit log */}
          {activeTab === 'audit' && (
            <section className={styles.tableCard}>
              {data.auditLogs.length === 0 ? (
                <p className={styles.emptyRow}>{ru ? 'Записей пока нет.' : 'No entries yet.'}</p>
              ) : (
                <ol className={styles.auditList}>
                  {data.auditLogs.map((log: any) => (
                    <li key={log.id} className={styles.auditItem}>
                      <span className={styles.auditDot} aria-hidden="true" />
                      <div className={styles.auditBody}>
                        <div className={styles.auditAction}>
                          {log.action} <span className={styles.sub}>· {log.entity}</span>
                        </div>
                        <div className={styles.auditDetails}>{log.details}</div>
                      </div>
                      <div className={styles.auditMeta}>
                        <div>{new Date(log.timestamp).toLocaleString(ru ? 'ru-RU' : 'en-GB')}</div>
                        <div className={styles.sub}>{log.author}</div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Modal: add product */}
      {showAddModal && (
        <div className={styles.modalBackdrop} onClick={() => setShowAddModal(false)}>
          <div
            className={styles.modalBox}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-product-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHead}>
              <h2 id="add-product-title">{ru ? 'Новый товар' : 'New product'}</h2>
              <button type="button" className={styles.modalClose} onClick={() => setShowAddModal(false)} aria-label={ru ? 'Закрыть' : 'Close'}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddProduct} className={styles.form}>
              <label className={styles.field}>
                <span>{ru ? 'Название (RU)' : 'Name (RU)'} *</span>
                <input type="text" required placeholder="Sony PlayStation 5 Pro" value={newTitleRu} onChange={(e) => setNewTitleRu(e.target.value)} autoFocus />
              </label>

              <label className={styles.field}>
                <span>{ru ? 'Название (EN)' : 'Name (EN)'} *</span>
                <input type="text" required placeholder="Sony PlayStation 5 Pro" value={newTitleEn} onChange={(e) => setNewTitleEn(e.target.value)} />
              </label>

              <div className={styles.fieldRow}>
                <label className={styles.field}>
                  <span>{ru ? 'Цена, сум' : 'Price, UZS'} *</span>
                  <input type="number" min={0} required placeholder="9500000" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} />
                </label>
                <label className={styles.field}>
                  <span>{ru ? 'Остаток' : 'Stock'} *</span>
                  <input type="number" min={0} required value={newStock} onChange={(e) => setNewStock(e.target.value)} />
                </label>
              </div>

              <label className={styles.field}>
                <span>{ru ? 'Категория' : 'Category'}</span>
                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
                  {data.categories.map((c: any) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name[locale] || c.name.ru}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.field}>
                <span>{ru ? 'URL фотографии' : 'Image URL'}</span>
                <input type="url" value={newImage} onChange={(e) => setNewImage(e.target.value)} />
              </label>

              <div className={styles.modalActions}>
                <Button variant="secondary" size="md" onClick={() => setShowAddModal(false)} type="button">
                  {ru ? 'Отмена' : 'Cancel'}
                </Button>
                <Button variant="primary" size="md" type="submit" disabled={saving}>
                  {saving ? (ru ? 'Сохранение…' : 'Saving…') : ru ? 'Создать товар' : 'Create product'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
