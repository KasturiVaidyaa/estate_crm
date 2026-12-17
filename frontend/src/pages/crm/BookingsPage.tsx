import React, { useCallback, useEffect, useState } from 'react';
import { Building2, CalendarCheck, History, Loader2, Plus, X } from 'lucide-react';
import { apiClient, extractApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { BookingItem, LeadItem, PropertyItem } from '../../types';
import { formatCurrencyINR, formatDateShort, formatDateTimeShort } from '../../utils/format';

export const BookingsPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [historyBooking, setHistoryBooking] = useState<BookingItem | null>(null);
  const [savingBooking, setSavingBooking] = useState(false);

  const [bookingForm, setBookingForm] = useState({
    leadId: '',
    propertyId: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    propertyTitle: '',
    unitDetails: '',
    bookingType: 'Site Visit' as 'Site Visit' | 'Unit Reservation' | 'Deal Booking',
    bookingDate: '',
    viewingSchedule: '',
    bookingAmount: '0',
    totalDealValue: '0',
    status: 'Scheduled' as 'Scheduled' | 'Confirmed' | 'Pending Payment' | 'Completed' | 'Cancelled',
    notes: '',
  });

  const [propForm, setPropForm] = useState({
    title: '',
    projectName: '',
    type: 'Apartment' as 'Apartment' | 'Villa' | 'Commercial' | 'Plot' | 'Penthouse' | 'Studio',
    location: '',
    city: '',
    price: '',
    unitNumber: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [bookRes, leadsRes] = await Promise.all([
        apiClient.get<{
          success: boolean;
          data: { bookings: BookingItem[]; properties: PropertyItem[] };
        }>('/bookings', { params: { status: statusFilter } }),
        apiClient.get<{ success: boolean; data: { leads: LeadItem[] } }>('/leads?limit=50'),
      ]);
      setBookings(bookRes.data.data.bookings);
      setProperties(bookRes.data.data.properties);
      setLeads(leadsRes.data.data.leads);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load bookings'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSelectLead = (leadId: string) => {
    const found = leads.find((l) => l._id === leadId);
    setBookingForm((prev) => ({
      ...prev,
      leadId,
      customerName: found ? found.name : prev.customerName,
      customerEmail: found?.email ?? prev.customerEmail,
      customerPhone: found ? found.phone : prev.customerPhone,
    }));
  };

  const handleSelectProperty = (propertyId: string) => {
    const found = properties.find((p) => p._id === propertyId);
    setBookingForm((prev) => ({
      ...prev,
      propertyId,
      propertyTitle: found ? found.title : prev.propertyTitle,
      unitDetails: found?.unitNumber ? `Unit ${found.unitNumber} • ${found.location}` : prev.unitDetails,
      totalDealValue: found ? String(found.price) : prev.totalDealValue,
    }));
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBooking(true);
    setError(null);
    try {
      await apiClient.post('/bookings', {
        ...bookingForm,
        bookingAmount: Number(bookingForm.bookingAmount) || 0,
        totalDealValue: Number(bookingForm.totalDealValue) || 0,
      });
      setSuccessMsg('Booking created successfully.');
      setBookingModalOpen(false);
      void loadData();
    } catch (err) {
      setError(extractApiError(err, 'Failed to create booking'));
    } finally {
      setSavingBooking(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await apiClient.put(`/bookings/${id}`, { status });
      setSuccessMsg(`Booking status updated to ${status}.`);
      void loadData();
    } catch (err) {
      setError(extractApiError(err, 'Unable to update booking status'));
    }
  };

  const handleAddProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/properties', {
        ...propForm,
        price: Number(propForm.price) || 0,
      });
      setSuccessMsg('Property added to inventory.');
      setPropForm({
        title: '',
        projectName: '',
        type: 'Apartment',
        location: '',
        city: '',
        price: '',
        unitNumber: '',
      });
      void loadData();
    } catch (err) {
      setError(extractApiError(err, 'Unable to add property'));
    }
  };

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Booking Management</h1>
          <p className="text-xs text-slate-500">
            Manage site visits, unit reservations, deal bookings, and property inventory
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="All">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Pending Payment">Pending Payment</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          {hasPermission('bookings:manage') && (
            <button
              type="button"
              onClick={() => setBookingModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              <Plus className="h-4 w-4" />
              New Booking
            </button>
          )}
        </div>
      </div>

      {successMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
          {successMsg}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Bookings Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card">
        <div className="border-b border-slate-100 px-5 py-4 flex items-center gap-2">
          <CalendarCheck className="h-4 w-4 text-brand-600" />
          <h2 className="text-sm font-bold text-slate-900">Bookings &amp; Viewing Schedules</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase text-slate-500">
                <th className="px-4 py-3">Code &amp; Type</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Property &amp; Unit</th>
                <th className="px-4 py-3">Dates</th>
                <th className="px-4 py-3">Amount / Deal Value</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No bookings found.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <div className="font-bold text-brand-700">{b.bookingCode}</div>
                      <div className="text-[11px] text-slate-500">{b.bookingType}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{b.customerName}</div>
                      <div className="text-[11px] text-slate-500">{b.customerPhone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800">{b.propertyTitle}</div>
                      {b.unitDetails && (
                        <div className="text-[11px] text-slate-500">{b.unitDetails}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-600">
                      <div>Booked: {formatDateShort(b.bookingDate)}</div>
                      {b.viewingSchedule && (
                        <div className="text-brand-600">
                          Viewing: {formatDateTimeShort(b.viewingSchedule)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">
                        {formatCurrencyINR(b.totalDealValue)}
                      </div>
                      <div className="text-[11px] text-emerald-700">
                        Token: {formatCurrencyINR(b.bookingAmount)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {hasPermission('bookings:manage') ? (
                        <select
                          value={b.status}
                          onChange={(e) => handleStatusChange(b._id, e.target.value)}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700"
                        >
                          {['Scheduled', 'Confirmed', 'Pending Payment', 'Completed', 'Cancelled'].map(
                            (st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            )
                          )}
                        </select>
                      ) : (
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-semibold text-brand-700">
                          {b.status}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setHistoryBooking(b)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        <History className="h-3.5 w-3.5" />
                        Log
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Property Inventory */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card ${
            hasPermission('bookings:manage') ? 'lg:col-span-7' : 'lg:col-span-12'
          }`}
        >
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">Property Inventory</h2>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {properties.map((p) => (
              <div key={p._id} className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{p.title}</span>
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700">
                    {p.status}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {p.projectName} &bull; {p.location}, {p.city}
                </div>
                <div className="mt-2 flex items-center justify-between font-bold text-slate-800">
                  <span>{formatCurrencyINR(p.price)}</span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {p.unitNumber ? `Unit ${p.unitNumber}` : p.type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {hasPermission('bookings:manage') && (
          <form
            onSubmit={handleAddProperty}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card lg:col-span-5 space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900">Add Property Unit</h2>
            <input
              type="text"
              required
              value={propForm.title}
              onChange={(e) => setPropForm({ ...propForm, title: e.target.value })}
              placeholder="Property title (e.g. Crest 3BHK)"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={propForm.projectName}
                onChange={(e) => setPropForm({ ...propForm, projectName: e.target.value })}
                placeholder="Project name"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
              <select
                value={propForm.type}
                onChange={(e) =>
                  setPropForm({
                    ...propForm,
                    type: e.target.value as
                      | 'Apartment'
                      | 'Villa'
                      | 'Commercial'
                      | 'Plot'
                      | 'Penthouse'
                      | 'Studio',
                  })
                }
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
              >
                {['Apartment', 'Villa', 'Commercial', 'Plot', 'Penthouse', 'Studio'].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={propForm.location}
                onChange={(e) => setPropForm({ ...propForm, location: e.target.value })}
                placeholder="Locality"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={propForm.city}
                onChange={(e) => setPropForm({ ...propForm, city: e.target.value })}
                placeholder="City"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="number"
                required
                min="0"
                value={propForm.price}
                onChange={(e) => setPropForm({ ...propForm, price: e.target.value })}
                placeholder="Price (INR)"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={propForm.unitNumber}
                onChange={(e) => setPropForm({ ...propForm, unitNumber: e.target.value })}
                placeholder="Unit No. (e.g. B-402)"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-700"
            >
              Add Property
            </button>
          </form>
        )}
      </div>

      {/* Create Booking Modal */}
      {bookingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Create Booking / Site Visit</h2>
              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateBooking} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Link Lead (Optional)
                </label>
                <select
                  value={bookingForm.leadId}
                  onChange={(e) => handleSelectLead(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="">-- Walk-in / Direct --</option>
                  {leads.map((l) => (
                    <option key={l._id} value={l._id}>
                      {l.name} ({l.phone})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Link Property (Optional)
                </label>
                <select
                  value={bookingForm.propertyId}
                  onChange={(e) => handleSelectProperty(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="">-- Custom Property --</option>
                  {properties.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={bookingForm.customerName}
                  onChange={(e) => setBookingForm({ ...bookingForm, customerName: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Customer Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={bookingForm.customerPhone}
                  onChange={(e) => setBookingForm({ ...bookingForm, customerPhone: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Property Title *
                </label>
                <input
                  type="text"
                  required
                  value={bookingForm.propertyTitle}
                  onChange={(e) => setBookingForm({ ...bookingForm, propertyTitle: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Booking Type
                </label>
                <select
                  value={bookingForm.bookingType}
                  onChange={(e) =>
                    setBookingForm({
                      ...bookingForm,
                      bookingType: e.target.value as
                        | 'Site Visit'
                        | 'Unit Reservation'
                        | 'Deal Booking',
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="Site Visit">Site Visit</option>
                  <option value="Unit Reservation">Unit Reservation</option>
                  <option value="Deal Booking">Deal Booking</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Booking Date *
                </label>
                <input
                  type="date"
                  required
                  value={bookingForm.bookingDate}
                  onChange={(e) => setBookingForm({ ...bookingForm, bookingDate: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Viewing Schedule
                </label>
                <input
                  type="datetime-local"
                  value={bookingForm.viewingSchedule}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, viewingSchedule: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Token / Booking Amount (INR)
                </label>
                <input
                  type="number"
                  min="0"
                  value={bookingForm.bookingAmount}
                  onChange={(e) => setBookingForm({ ...bookingForm, bookingAmount: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Total Deal Value (INR)
                </label>
                <input
                  type="number"
                  min="0"
                  value={bookingForm.totalDealValue}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, totalDealValue: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingBooking}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                >
                  {savingBooking && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Booking History Modal */}
      {historyBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">
                History &bull; {historyBooking.bookingCode}
              </h2>
              <button
                type="button"
                onClick={() => setHistoryBooking(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5">
              {historyBooking.history.map((h, i) => (
                <div key={i} className="rounded-xl border border-slate-100 p-3 text-xs">
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>{h.action}</span>
                    <span className="text-brand-600">{h.status}</span>
                  </div>
                  {h.note && <p className="mt-1 text-slate-600">{h.note}</p>}
                  <div className="mt-1 text-[10px] text-slate-400">
                    {formatDateTimeShort(h.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
