import { useForm } from '@inertiajs/react';

import {
    Btn,
    Field,
    Input,
    MoneyInput,
    SearchSelect,
    Select,
    Textarea,
} from '@/components/tripin/ui';

interface Category {
    id: number;
    name: string;
}

export interface FacilityRow {
    name: string;
    type: 'included' | 'excluded';
}

export interface ItineraryRow {
    time: string;
    activity: string;
}

export interface TourFormData {
    tour_category_id: string;
    name: string;
    description: string;
    pricing_type: 'open_trip' | 'private_trip';
    price_per_pax: string;
    price_private: string;
    min_pax: string;
    max_pax: string;
    duration_hours: string;
    meeting_point: string;
    meeting_point_url: string;
    is_active: boolean;
    facilities: FacilityRow[];
    itineraries: ItineraryRow[];
}

interface TourFormProps {
    categories: Category[];
    initial: TourFormData;
    submitLabel: string;
    cancelHref: string;
    onSubmit: (form: ReturnType<typeof useForm<TourFormData>>) => void;
}

const sectionTitle: React.CSSProperties = {
    fontSize: 15.5,
    fontWeight: 600,
    marginBottom: 4,
};
const grid2: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(2,1fr)',
    gap: 16,
};

export function TourForm({
    categories,
    initial,
    submitLabel,
    cancelHref,
    onSubmit,
}: TourFormProps) {
    const form = useForm<TourFormData>(initial);
    const { data, setData, errors, processing } = form;
    const nestedErr = errors as Record<string, string | undefined>;
    const isOpen = data.pricing_type === 'open_trip';

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(form);
    };

    const addFacility = () =>
        setData('facilities', [
            ...data.facilities,
            { name: '', type: 'included' },
        ]);
    const removeFacility = (i: number) =>
        setData(
            'facilities',
            data.facilities.filter((_, idx) => idx !== i),
        );
    const setFacility = (i: number, patch: Partial<FacilityRow>) =>
        setData(
            'facilities',
            data.facilities.map((f, idx) =>
                idx === i ? { ...f, ...patch } : f,
            ),
        );

    const addItinerary = () =>
        setData('itineraries', [
            ...data.itineraries,
            { time: '', activity: '' },
        ]);
    const removeItinerary = (i: number) =>
        setData(
            'itineraries',
            data.itineraries.filter((_, idx) => idx !== i),
        );
    const setItinerary = (i: number, patch: Partial<ItineraryRow>) =>
        setData(
            'itineraries',
            data.itineraries.map((it, idx) =>
                idx === i ? { ...it, ...patch } : it,
            ),
        );

    return (
        <form
            onSubmit={submit}
            style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
                maxWidth: 880,
            }}
        >
            {/* Info */}
            <div
                className="tp-card"
                style={{
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 18,
                }}
            >
                <div style={sectionTitle}>Informasi Tour</div>

                <div style={grid2}>
                    <Field
                        label="Kategori"
                        required
                        error={errors.tour_category_id}
                    >
                        <SearchSelect
                            value={data.tour_category_id}
                            onChange={(v) => setData('tour_category_id', v)}
                            options={categories.map((c) => ({
                                value: String(c.id),
                                label: c.name,
                            }))}
                            placeholder="Pilih kategori"
                            searchPlaceholder="Cari kategori..."
                            error={!!errors.tour_category_id}
                        />
                    </Field>
                    <Field label="Nama Tour" required error={errors.name}>
                        <Input
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Contoh: Open Trip Pulau Pahawang"
                            error={!!errors.name}
                        />
                    </Field>
                </div>

                <Field label="Deskripsi" required error={errors.description}>
                    <Textarea
                        rows={4}
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        placeholder="Deskripsi singkat paket tour..."
                        error={!!errors.description}
                    />
                </Field>

                <div style={grid2}>
                    <Field
                        label="Tipe Harga"
                        required
                        error={errors.pricing_type}
                    >
                        <Select
                            value={data.pricing_type}
                            onChange={(e) =>
                                setData(
                                    'pricing_type',
                                    e.target
                                        .value as TourFormData['pricing_type'],
                                )
                            }
                        >
                            <option value="open_trip">
                                Open Trip (per pax)
                            </option>
                            <option value="private_trip">
                                Private Trip (per grup)
                            </option>
                        </Select>
                    </Field>
                    {isOpen ? (
                        <Field
                            label="Harga per Pax"
                            required
                            error={errors.price_per_pax}
                        >
                            <MoneyInput
                                value={data.price_per_pax}
                                onChange={(v) => setData('price_per_pax', v)}
                                placeholder="250.000"
                                error={!!errors.price_per_pax}
                            />
                        </Field>
                    ) : (
                        <Field
                            label="Harga Private (per grup)"
                            required
                            error={errors.price_private}
                        >
                            <MoneyInput
                                value={data.price_private}
                                onChange={(v) => setData('price_private', v)}
                                placeholder="3.500.000"
                                error={!!errors.price_private}
                            />
                        </Field>
                    )}
                </div>

                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3,1fr)',
                        gap: 16,
                    }}
                >
                    <Field label="Min. Pax" required error={errors.min_pax}>
                        <Input
                            type="number"
                            value={data.min_pax}
                            onChange={(e) => setData('min_pax', e.target.value)}
                            placeholder="1"
                            error={!!errors.min_pax}
                        />
                    </Field>
                    <Field label="Maks. Pax" required error={errors.max_pax}>
                        <Input
                            type="number"
                            value={data.max_pax}
                            onChange={(e) => setData('max_pax', e.target.value)}
                            placeholder="20"
                            error={!!errors.max_pax}
                        />
                    </Field>
                    <Field
                        label="Durasi (jam)"
                        required
                        error={errors.duration_hours}
                    >
                        <Input
                            type="number"
                            value={data.duration_hours}
                            onChange={(e) =>
                                setData('duration_hours', e.target.value)
                            }
                            placeholder="10"
                            error={!!errors.duration_hours}
                        />
                    </Field>
                </div>

                <div style={grid2}>
                    <Field
                        label="Meeting Point"
                        required
                        error={errors.meeting_point}
                    >
                        <Input
                            value={data.meeting_point}
                            onChange={(e) =>
                                setData('meeting_point', e.target.value)
                            }
                            placeholder="Contoh: Dermaga Ketapang"
                            error={!!errors.meeting_point}
                        />
                    </Field>
                    <Field
                        label="Link Google Maps"
                        error={errors.meeting_point_url}
                        help="Opsional"
                    >
                        <Input
                            value={data.meeting_point_url}
                            onChange={(e) =>
                                setData('meeting_point_url', e.target.value)
                            }
                            placeholder="https://maps.google.com/..."
                            error={!!errors.meeting_point_url}
                        />
                    </Field>
                </div>

                <Field label="Status" required>
                    <Select
                        value={data.is_active ? '1' : '0'}
                        onChange={(e) =>
                            setData('is_active', e.target.value === '1')
                        }
                    >
                        <option value="1">Aktif</option>
                        <option value="0">Nonaktif</option>
                    </Select>
                </Field>
            </div>

            {/* Fasilitas */}
            <div
                className="tp-card"
                style={{
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <div style={sectionTitle}>Fasilitas</div>
                    <Btn
                        variant="outline"
                        size="sm"
                        icon="plus"
                        onClick={addFacility}
                    >
                        Tambah Fasilitas
                    </Btn>
                </div>
                {data.facilities.length === 0 && (
                    <span className="muted" style={{ fontSize: 13 }}>
                        Belum ada fasilitas.
                    </span>
                )}
                {data.facilities.map((f, i) => (
                    <div
                        key={i}
                        style={{
                            display: 'flex',
                            gap: 10,
                            alignItems: 'flex-start',
                        }}
                    >
                        <div style={{ flex: 1 }}>
                            <Input
                                value={f.name}
                                onChange={(e) =>
                                    setFacility(i, { name: e.target.value })
                                }
                                placeholder="Contoh: Kapal PP"
                                error={!!nestedErr[`facilities.${i}.name`]}
                            />
                        </div>
                        <div style={{ width: 170 }}>
                            <Select
                                value={f.type}
                                onChange={(e) =>
                                    setFacility(i, {
                                        type: e.target
                                            .value as FacilityRow['type'],
                                    })
                                }
                            >
                                <option value="included">Termasuk</option>
                                <option value="excluded">Tidak Termasuk</option>
                            </Select>
                        </div>
                        <Btn
                            variant="danger"
                            size="sm"
                            icon="trash"
                            onClick={() => removeFacility(i)}
                        />
                    </div>
                ))}
            </div>

            {/* Itinerary */}
            <div
                className="tp-card"
                style={{
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <div style={sectionTitle}>Itinerary</div>
                    <Btn
                        variant="outline"
                        size="sm"
                        icon="plus"
                        onClick={addItinerary}
                    >
                        Tambah Aktivitas
                    </Btn>
                </div>
                {data.itineraries.length === 0 && (
                    <span className="muted" style={{ fontSize: 13 }}>
                        Belum ada itinerary.
                    </span>
                )}
                {data.itineraries.map((it, i) => (
                    <div
                        key={i}
                        style={{
                            display: 'flex',
                            gap: 10,
                            alignItems: 'flex-start',
                        }}
                    >
                        <div style={{ width: 120 }}>
                            <Input
                                value={it.time}
                                onChange={(e) =>
                                    setItinerary(i, { time: e.target.value })
                                }
                                placeholder="08:00"
                                error={!!nestedErr[`itineraries.${i}.time`]}
                            />
                        </div>
                        <div style={{ flex: 1 }}>
                            <Input
                                value={it.activity}
                                onChange={(e) =>
                                    setItinerary(i, {
                                        activity: e.target.value,
                                    })
                                }
                                placeholder="Contoh: Berangkat dari dermaga"
                                error={!!nestedErr[`itineraries.${i}.activity`]}
                            />
                        </div>
                        <Btn
                            variant="danger"
                            size="sm"
                            icon="trash"
                            onClick={() => removeItinerary(i)}
                        />
                    </div>
                ))}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
                <Btn
                    type="submit"
                    variant="primary"
                    icon="save"
                    loading={processing}
                >
                    {submitLabel}
                </Btn>
                <Btn variant="outline" icon="arrowLeft" href={cancelHref}>
                    Batal
                </Btn>
            </div>
        </form>
    );
}
