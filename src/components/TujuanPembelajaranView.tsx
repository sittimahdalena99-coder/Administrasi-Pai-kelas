import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { CHAPTER_TITLES, KELAS_LIST, ROMBEL_LIST } from '../data/kurikulumMerdekaTP';
import { KelasLevel, RombelLetter, SemesterNumber, TujuanPembelajaran } from '../types/pai';

interface TujuanPembelajaranViewProps {
  tpList: TujuanPembelajaran[];
  kelasFilter: 'Semua' | KelasLevel;
  onChangeKelasFilter: (val: 'Semua' | KelasLevel) => void;
  onAddTP: (item: Omit<TujuanPembelajaran, 'id'>) => void;
  onUpdateTP: (item: TujuanPembelajaran) => void;
  onDeleteTP: (id: string) => void;
}

interface TPFormState {
  id?: string;
  kelas: KelasLevel;
  rombel: 'Semua' | RombelLetter;
  semester: SemesterNumber;
  bab: number;
  lingkupMateri: string;
  kodeTp: string;
  deskripsi: string;
}

export function TujuanPembelajaranView({
  tpList,
  kelasFilter,
  onChangeKelasFilter,
  onAddTP,
  onUpdateTP,
  onDeleteTP,
}: TujuanPembelajaranViewProps) {
  const [rombelFilter, setRombelFilter] = useState<'Semua' | RombelLetter>('Semua');
  const [semesterFilter, setSemesterFilter] = useState<'Semua' | SemesterNumber>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [form, setForm] = useState<TPFormState>({
    kelas: 1,
    rombel: 'Semua',
    semester: 1,
    bab: 1,
    lingkupMateri: CHAPTER_TITLES[1][1],
    kodeTp: '1.1.4',
    deskripsi: '',
  });

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tpList
      .filter((tp) => {
        if (kelasFilter !== 'Semua' && tp.kelas !== kelasFilter) return false;
        if (rombelFilter !== 'Semua' && tp.rombel !== 'Semua' && tp.rombel !== rombelFilter)
          return false;
        if (semesterFilter !== 'Semua' && tp.semester !== semesterFilter) return false;
        if (q) {
          const hay = `${tp.kodeTp} ${tp.lingkupMateri} ${tp.deskripsi}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) =>
        a.kelas !== b.kelas
          ? a.kelas - b.kelas
          : a.bab !== b.bab
          ? a.bab - b.bab
          : a.kodeTp.localeCompare(b.kodeTp)
      );
  }, [tpList, kelasFilter, rombelFilter, semesterFilter, searchQuery]);

  const openAddModal = () => {
    const defaultKelas = kelasFilter === 'Semua' ? 1 : kelasFilter;
    const defaultSem: SemesterNumber = semesterFilter === 'Semua' ? 1 : semesterFilter;
    const defaultBab = defaultSem === 1 ? 1 : 6;
    const existingCount = tpList.filter(
      (t) => t.kelas === defaultKelas && t.bab === defaultBab
    ).length;

    setForm({
      kelas: defaultKelas,
      rombel: rombelFilter,
      semester: defaultSem,
      bab: defaultBab,
      lingkupMateri: CHAPTER_TITLES[defaultKelas][defaultBab],
      kodeTp: `${defaultKelas}.${defaultBab}.${existingCount + 1}`,
      deskripsi: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (tp: TujuanPembelajaran) => {
    setForm({
      id: tp.id,
      kelas: tp.kelas,
      rombel: tp.rombel,
      semester: tp.semester,
      bab: tp.bab,
      lingkupMateri: tp.lingkupMateri,
      kodeTp: tp.kodeTp,
      deskripsi: tp.deskripsi,
    });
    setModalOpen(true);
  };

  const handleFormKelasOrBabChange = (nextKelas: KelasLevel, nextBab: number) => {
    const nextSem: SemesterNumber = nextBab <= 5 ? 1 : 2;
    setForm((prev) => ({
      ...prev,
      kelas: nextKelas,
      bab: nextBab,
      semester: nextSem,
      lingkupMateri: CHAPTER_TITLES[nextKelas][nextBab] || prev.lingkupMateri,
    }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.kodeTp.trim() || !form.deskripsi.trim()) return;

    const payload: Omit<TujuanPembelajaran, 'id'> = {
      kelas: form.kelas,
      rombel: form.rombel,
      semester: form.bab <= 5 ? 1 : 2,
      bab: form.bab,
      lingkupMateri: form.lingkupMateri.trim() || CHAPTER_TITLES[form.kelas][form.bab],
      kodeTp: form.kodeTp.trim(),
      deskripsi: form.deskripsi.trim(),
    };

    if (form.id) {
      onUpdateTP({ id: form.id, ...payload });
    } else {
      onAddTP(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Kelas Filter */}
          <div className="flex items-center gap-1.5">
            <label htmlFor="tp-kelas-filter" className="text-xs font-medium text-slate-600">
              Kelas:
            </label>
            <select
              id="tp-kelas-filter"
              value={kelasFilter}
              onChange={(e) =>
                onChangeKelasFilter(
                  e.target.value === 'Semua' ? 'Semua' : (Number(e.target.value) as KelasLevel)
                )
              }
              className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 cursor-pointer"
            >
              <option value="Semua">Semua Kelas (1–6)</option>
              {KELAS_LIST.map((k) => (
                <option key={k} value={k}>
                  Kelas {k}
                </option>
              ))}
            </select>
          </div>

          {/* Rombel Filter */}
          <div className="flex items-center gap-1.5">
            <label htmlFor="tp-rombel-filter" className="text-xs font-medium text-slate-600">
              Rombel:
            </label>
            <select
              id="tp-rombel-filter"
              value={rombelFilter}
              onChange={(e) => setRombelFilter(e.target.value as 'Semua' | RombelLetter)}
              className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 cursor-pointer"
            >
              <option value="Semua">Semua (A, B, C, D)</option>
              {ROMBEL_LIST.map((r) => (
                <option key={r} value={r}>
                  Rombel {r}
                </option>
              ))}
            </select>
          </div>

          {/* Semester Filter */}
          <div className="flex items-center gap-1.5">
            <label htmlFor="tp-sem-filter" className="text-xs font-medium text-slate-600">
              Semester:
            </label>
            <select
              id="tp-sem-filter"
              value={semesterFilter}
              onChange={(e) =>
                setSemesterFilter(
                  e.target.value === 'Semua' ? 'Semua' : (Number(e.target.value) as SemesterNumber)
                )
              }
              className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 cursor-pointer"
            >
              <option value="Semua">Semester 1 & 2</option>
              <option value={1}>Semester 1 (Bab 1–5)</option>
              <option value={2}>Semester 2 (Bab 6–10)</option>
            </select>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode TP, materi, deskripsi..."
              className="pl-8 pr-3 py-1.5 w-60 sm:w-64 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:border-sky-600"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 ml-auto">
          <span className="text-xs text-slate-500 tabular-nums">
            Menampilkan <strong className="text-slate-800">{filteredList.length}</strong> TP
          </span>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah TP
          </button>
        </div>
      </div>

      {/* TP Data Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="table-scroll overflow-auto max-h-[calc(100vh-300px)] min-h-[380px]">
          <table className="w-full border-collapse text-xs text-left">
            <thead className="sticky top-0 z-10 bg-sky-950 text-white">
              <tr>
                <th className="py-3 px-3 font-semibold text-center w-12 border-b border-sky-900">
                  No
                </th>
                <th className="py-3 px-3 font-semibold w-20 border-b border-sky-900 whitespace-nowrap">
                  Kelas
                </th>
                <th className="py-3 px-3 font-semibold w-28 border-b border-sky-900 whitespace-nowrap">
                  Rombel
                </th>
                <th className="py-3 px-3 font-semibold w-24 border-b border-sky-900 whitespace-nowrap">
                  Semester
                </th>
                <th className="py-3 px-3 font-semibold w-20 border-b border-sky-900 whitespace-nowrap">
                  Bab
                </th>
                <th className="py-3 px-3 font-semibold min-w-[220px] border-b border-sky-900">
                  Lingkup Materi
                </th>
                <th className="py-3 px-3 font-semibold w-24 border-b border-sky-900 whitespace-nowrap">
                  Kode TP
                </th>
                <th className="py-3 px-3 font-semibold min-w-[320px] border-b border-sky-900">
                  Deskripsi Tujuan Pembelajaran
                </th>
                <th className="py-3 px-3 font-semibold text-center w-28 border-b border-sky-900">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">
                    Tidak ada Tujuan Pembelajaran yang sesuai dengan filter saat ini.
                  </td>
                </tr>
              ) : (
                filteredList.map((tp, idx) => (
                  <tr key={tp.id} className="hover:bg-sky-50/50 transition-colors">
                    <td className="py-2.5 px-3 text-center font-mono-num text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-800 whitespace-nowrap">
                      Kelas {tp.kelas}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                      {tp.rombel === 'Semua' ? 'A, B, C, D' : `Rombel ${tp.rombel}`}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                      Semester {tp.semester}
                    </td>
                    <td className="py-2.5 px-3 font-mono-num text-sky-900 font-medium whitespace-nowrap">
                      Bab {tp.bab}
                    </td>
                    <td className="py-2.5 px-3 text-slate-800 font-medium">{tp.lingkupMateri}</td>
                    <td className="py-2.5 px-3 font-mono-num font-semibold text-sky-800 whitespace-nowrap">
                      {tp.kodeTp}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 leading-relaxed">{tp.deskripsi}</td>
                    <td className="py-2.5 px-3 text-center">
                      {deleteConfirmId === tp.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteTP(tp.id);
                              setDeleteConfirmId(null);
                            }}
                            className="px-2 py-1 text-[11px] font-medium text-white bg-rose-600 hover:bg-rose-700 rounded cursor-pointer"
                          >
                            Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-2 py-1 text-[11px] font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(tp)}
                            title="Edit TP"
                            aria-label={`Edit TP ${tp.kodeTp}`}
                            className="p-1.5 text-sky-700 hover:bg-sky-100 rounded-md transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(tp.id)}
                            title="Hapus TP"
                            aria-label={`Hapus TP ${tp.kodeTp}`}
                            className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-md transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit TP Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tp-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <h2 id="tp-modal-title" className="text-base font-semibold text-slate-900">
                {form.id ? 'Edit Tujuan Pembelajaran' : 'Tambah Tujuan Pembelajaran'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="tp-form-kelas" className="block text-xs font-medium text-slate-700 mb-1">
                    Kelas
                  </label>
                  <select
                    id="tp-form-kelas"
                    value={form.kelas}
                    onChange={(e) =>
                      handleFormKelasOrBabChange(Number(e.target.value) as KelasLevel, form.bab)
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                  >
                    {KELAS_LIST.map((k) => (
                      <option key={k} value={k}>
                        Kelas {k}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="tp-form-rombel" className="block text-xs font-medium text-slate-700 mb-1">
                    Rombel
                  </label>
                  <select
                    id="tp-form-rombel"
                    value={form.rombel}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        rombel: e.target.value as 'Semua' | RombelLetter,
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                  >
                    <option value="Semua">Semua (A, B, C, D)</option>
                    {ROMBEL_LIST.map((r) => (
                      <option key={r} value={r}>
                        Rombel {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="tp-form-bab" className="block text-xs font-medium text-slate-700 mb-1">
                    Bab & Semester
                  </label>
                  <select
                    id="tp-form-bab"
                    value={form.bab}
                    onChange={(e) =>
                      handleFormKelasOrBabChange(form.kelas, Number(e.target.value))
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((b) => (
                      <option key={b} value={b}>
                        Bab {b} (Smt {b <= 5 ? 1 : 2})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="tp-form-kode" className="block text-xs font-medium text-slate-700 mb-1">
                    Kode TP
                  </label>
                  <input
                    id="tp-form-kode"
                    type="text"
                    required
                    value={form.kodeTp}
                    onChange={(e) => setForm((prev) => ({ ...prev, kodeTp: e.target.value }))}
                    placeholder="cth. 4.1.4"
                    className="w-full px-3 py-2 text-xs font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="tp-form-lm" className="block text-xs font-medium text-slate-700 mb-1">
                    Lingkup Materi
                  </label>
                  <input
                    id="tp-form-lm"
                    type="text"
                    required
                    value={form.lingkupMateri}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, lingkupMateri: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="tp-form-desc" className="block text-xs font-medium text-slate-700 mb-1">
                  Deskripsi Tujuan Pembelajaran
                </label>
                <textarea
                  id="tp-form-desc"
                  rows={4}
                  required
                  value={form.deskripsi}
                  onChange={(e) => setForm((prev) => ({ ...prev, deskripsi: e.target.value }))}
                  placeholder="Tuliskan rumusan tujuan pembelajaran sesuai modul ajar..."
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-sky-800 hover:bg-sky-900 rounded-lg cursor-pointer"
                >
                  {form.id ? 'Simpan Perubahan' : 'Tambahkan TP'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
