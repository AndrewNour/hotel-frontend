import React, { useCallback, useEffect, useState } from 'react';
import { BedDouble, PlusCircle, Edit3, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../common/Toast';
import { SkeletonTable } from '../common/Loader';
import LiveBadge from '../common/LiveBadge';
import Pagination from '../common/Pagination';
import Modal from '../common/Modal';
import ImageUploadField from '../common/ImageUploadField';

const AdminRoomsManager = () => {
  const { t, isArabic } = useLanguage();
  const { showToast } = useToast();

  const [rooms, setRooms] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 6, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [form, setForm] = useState({
    roomNumber: '',
    title: '',
    type: 'suite',
    pricePerNight: 450,
    capacity: 2,
    sizeSqm: 65,
    status: 'available',
    featured: false,
    description: '',
    image: '',
  });
  const [saving, setSaving] = useState(false);

  const loadRooms = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/rooms', { params: { page, limit: 6, sort: 'room_number' } });
      setRooms(res.data?.data || []);
      if (res.data?.pagination) setPagination(res.data.pagination);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  const handleStatusChange = async (roomId, status) => {
    try {
      await api.patch(`/rooms/${roomId}/status`, { status });
      setRooms((prev) => prev.map((r) => (r._id === roomId ? { ...r, status } : r)));
      showToast(isArabic ? 'تم تحديث حالة الغرفة بنجاح' : 'Room status updated!', 'success');
    } catch {
      showToast('Failed to update room status', 'error');
    }
  };

  const openCreate = () => {
    setEditingRoom(null);
    setForm({
      roomNumber: '',
      title: '',
      type: 'suite',
      pricePerNight: 450,
      capacity: 2,
      sizeSqm: 65,
      status: 'available',
      featured: false,
      description: '',
      image: '',
    });
    setModalOpen(true);
  };

  const openEdit = (room) => {
    setEditingRoom(room);
    setForm({
      roomNumber: room.roomNumber,
      title: isArabic ? room.titleAr || room.title : room.title,
      type: room.type,
      pricePerNight: room.pricePerNight,
      capacity: room.capacity,
      sizeSqm: room.sizeSqm || 60,
      status: room.status,
      featured: Boolean(room.featured),
      description: isArabic ? room.descriptionAr || room.description : room.description || '',
      image: room.images?.[0] || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanTitle = form.title.trim();
      const cleanDesc = form.description.trim();

      const payload = {
        roomNumber: form.roomNumber.trim(),
        type: form.type,
        pricePerNight: Number(form.pricePerNight),
        capacity: Number(form.capacity),
        sizeSqm: Number(form.sizeSqm),
        status: form.status,
        featured: form.featured,
        title: editingRoom ? (isArabic ? editingRoom.title || cleanTitle : cleanTitle) : cleanTitle,
        titleAr: editingRoom ? (isArabic ? cleanTitle : editingRoom.titleAr || cleanTitle) : cleanTitle,
        description: editingRoom ? (isArabic ? editingRoom.description || cleanDesc : cleanDesc) : cleanDesc,
        descriptionAr: editingRoom ? (isArabic ? cleanDesc : editingRoom.descriptionAr || cleanDesc) : cleanDesc,
        images: form.image ? [form.image] : ['/images/suite-ocean.jpg'],
      };

      if (editingRoom) {
        await api.put(`/rooms/${editingRoom._id}`, payload);
        showToast(isArabic ? 'تم تحديث بيانات الجناح بنجاح' : 'Suite updated successfully!', 'success');
      } else {
        await api.post('/rooms', payload);
        showToast(isArabic ? 'تم إضافة الجناح الجديد بنجاح' : 'New suite added!', 'success');
      }
      setModalOpen(false);
      loadRooms();
    } catch (err) {
      showToast(err.response?.data?.message || 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('deleteConfirm'))) return;
    try {
      await api.delete(`/rooms/${id}`);
      showToast(isArabic ? 'تم حذف الغرفة' : 'Suite removed', 'success');
      loadRooms();
    } catch {
      showToast('Delete failed', 'error');
    }
  };

  return (
    <div>
      <div className="section-header" style={{ marginBottom: '1.25rem' }}>
        <div>
          <h2 className="section-title serif-heading" style={{ fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <BedDouble size={24} color="var(--gold)" /> {t('roomsManagerTitle')}
          </h2>
        </div>

        <button type="button" className="btn btn-gold" onClick={openCreate}>
          <PlusCircle size={16} />
          <span>{t('addNewRoom')}</span>
        </button>
      </div>

      {loading ? (
        <SkeletonTable rows={6} cols={6} />
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('suiteCol')}</th>
                  <th>{t('roomNo')}</th>
                  <th>{t('typeCol')}</th>
                  <th>{t('pricePerNightLabel')}</th>
                  <th>{t('liveStatus')}</th>
                  <th>{t('actionsCol')}</th>
                </tr>
              </thead>
              <tbody>
                {rooms.map((r) => (
                  <tr key={r._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div
                          style={{
                            width: '62px',
                            height: '44px',
                            padding: '2px',
                            borderRadius: '10px',
                            background: 'var(--bg-surface-soft)',
                            border: '1px solid var(--border-color)',
                            flexShrink: 0,
                          }}
                        >
                          <img
                            src={r.images?.[0] || '/images/suite-ocean.jpg'}
                            alt={r.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }}
                          />
                        </div>
                        <div>
                          <div style={{ fontWeight: 700 }}>{isArabic ? r.titleAr || r.title : r.title}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {r.capacity} {t('guestsPlural')} • {r.sizeSqm} m²
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontWeight: 700 }}>#{r.roomNumber}</td>
                    <td>{t(`type${r.type.charAt(0).toUpperCase() + r.type.slice(1)}`)}</td>
                    <td style={{ fontWeight: 800, color: 'var(--gold)' }}>${r.pricePerNight}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <LiveBadge status={r.status} />
                        <select
                          value={r.status}
                          onChange={(e) => handleStatusChange(r._id, e.target.value)}
                          style={{ padding: '0.32rem 0.6rem', fontSize: '0.78rem' }}
                        >
                          <option value="available">{t('availableNow')}</option>
                          <option value="booked">{t('booked')}</option>
                          <option value="maintenance">{t('maintenance')}</option>
                        </select>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(r)}>
                          <Edit3 size={14} />
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(r._id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={setPage}
          />
        </div>
      )}

      {/* Single-language clean Suite Modal with real Image Upload */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingRoom ? t('editRoom') : t('addNewRoom')}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
          <div className="form-grid-2">
            <div className="form-group">
              <label>{t('roomNo')}</label>
              <input required value={form.roomNumber} onChange={(e) => setForm((p) => ({ ...p, roomNumber: e.target.value }))} placeholder="401" />
            </div>
            <div className="form-group">
              <label>{t('typeCol')}</label>
              <select value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}>
                <option value="suite">{t('typeSuite')}</option>
                <option value="penthouse">{t('typePenthouse')}</option>
                <option value="villa">{t('typeVilla')}</option>
                <option value="executive">{t('typeExecutive')}</option>
                <option value="deluxe">{t('typeDeluxe')}</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>{t('suiteNameLabel')}</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder={t('suiteNamePlaceholder')}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label>{t('pricePerNightLabel')}</label>
              <input type="number" min="50" required value={form.pricePerNight} onChange={(e) => setForm((p) => ({ ...p, pricePerNight: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>{t('capacityLabel')}</label>
              <input type="number" min="1" max="10" required value={form.capacity} onChange={(e) => setForm((p) => ({ ...p, capacity: e.target.value }))} />
            </div>
          </div>

          <ImageUploadField
            label={t('suitePhotoLabel')}
            value={form.image}
            onChange={(img) => setForm((p) => ({ ...p, image: img }))}
          />

          <div className="form-group">
            <label>{t('suiteDescLabel')}</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder={t('suiteDescPlaceholder')}
            />
          </div>

          <button type="submit" className="btn btn-gold" disabled={saving}>
            {saving ? '...' : t('saveRoom')}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default AdminRoomsManager;
