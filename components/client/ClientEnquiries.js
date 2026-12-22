'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Send,
  ShieldCheck,
} from 'lucide-react';

import {
  SERVICE_CATALOG,
  getServiceById,
  getBrandsForService,
} from '../../data/siteData';
import { PRODUCT_CATALOGUE, OTHER_OPTION } from '../../data/productCatalogue';
import { validateContactField } from '../../lib/contact-validation';

function createSubmissionId() {
  const bytes = new Uint8Array(16);

  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }

  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (value) =>
    value.toString(16).padStart(2, '0')
  ).join('');

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function formatDate(value) {
  if (!value) return 'Date not available';

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? 'Date not available'
    : new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
      }).format(date);
}

const EMPTY_LOCATION = {
  area: '',
  city: '',
  state: 'Karnataka',
  address: '',
  mapLink: '',
};

const EMPTY_PRODUCT_SELECTION = {
  brand: '',
  customBrand: '',
  productType: '',
  customProductType: '',
  model: '',
  customModel: '',
  quantity: '1',
};

function getProductOptions(serviceId) {
  const catalogEntry = (PRODUCT_CATALOGUE && PRODUCT_CATALOGUE[serviceId]) || {
    brands: [],
    types: [],
    models: {},
  };

  const serviceBrands = getBrandsForService(serviceId).map((b) => b.name);
  const combinedBrands = Array.from(
    new Set([...(catalogEntry.brands || []), ...serviceBrands])
  );

  const defaultTypes =
    catalogEntry.types && catalogEntry.types.length > 0
      ? catalogEntry.types
      : [
          'Supply & New Installation',
          'Repair & On-Site Servicing',
          'Configuration & Setup',
          'Hardware Replacement & Upgrade',
        ];

  return {
    brands: combinedBrands,
    types: defaultTypes,
    models: catalogEntry.models || {},
  };
}

function resolveProductValue(selectedValue, customValue) {
  return selectedValue === OTHER_OPTION
    ? customValue.trim()
    : selectedValue;
}

export function ClientEnquiryForm({
  initialServiceId = '',
  onCreated,
}) {
  const safeInitialService = getServiceById(initialServiceId)?.id || '';

  const [serviceId, setServiceId] = useState(safeInitialService);
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [location, setLocation] = useState({ ...EMPTY_LOCATION });
  const [productSelection, setProductSelection] = useState({
    ...EMPTY_PRODUCT_SELECTION,
  });

  const [error, setError] = useState('');
  const [saved, setSaved] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submissionId = useRef(createSubmissionId());

  const productOptions = getProductOptions(serviceId);

  const selectedBrand = resolveProductValue(
    productSelection.brand,
    productSelection.customBrand
  );

  const selectedProductType = resolveProductValue(
    productSelection.productType,
    productSelection.customProductType
  );

  const availableModels =
    productOptions.models?.[selectedBrand]?.[selectedProductType] || [];

  function updateLocation(event) {
    const { name, value } = event.target;

    setLocation((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function updateProductSelection(field, value) {
    setProductSelection((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleServiceChange(event) {
    const newServiceId = event.target.value;
    setServiceId(newServiceId);
    setProductSelection({ ...EMPTY_PRODUCT_SELECTION });
    setError('');
    setSaved(null);
  }

  function handleBrandChange(event) {
    const value = event.target.value;

    setProductSelection((current) => ({
      ...current,
      brand: value,
      customBrand: '',
      model: '',
      customModel: '',
    }));
  }

  function handleCustomBrandChange(event) {
    setProductSelection((current) => ({
      ...current,
      customBrand: event.target.value,
      model: '',
      customModel: '',
    }));
  }

  function handleProductTypeChange(event) {
    const value = event.target.value;

    setProductSelection((current) => ({
      ...current,
      productType: value,
      customProductType: '',
      model: '',
      customModel: '',
    }));
  }

  function handleCustomProductTypeChange(event) {
    setProductSelection((current) => ({
      ...current,
      customProductType: event.target.value,
      model: '',
      customModel: '',
    }));
  }

  function handleModelChange(event) {
    const value = event.target.value;

    setProductSelection((current) => ({
      ...current,
      model: value,
      customModel: '',
    }));
  }

  function validateProductForm() {
    if (!productSelection.brand) {
      return 'Please select a product brand.';
    }

    if (
      productSelection.brand === OTHER_OPTION &&
      !productSelection.customBrand.trim()
    ) {
      return 'Please enter the custom brand name.';
    }

    if (!productSelection.productType) {
      return 'Please select a product type.';
    }

    if (
      productSelection.productType === OTHER_OPTION &&
      !productSelection.customProductType.trim()
    ) {
      return 'Please enter the custom product type.';
    }

    if (!productSelection.model) {
      return 'Please select a model or standard configuration.';
    }

    if (
      productSelection.model === OTHER_OPTION &&
      !productSelection.customModel.trim()
    ) {
      return 'Please enter the custom model or requirements.';
    }

    const quantity = Number(productSelection.quantity);

    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 10000
    ) {
      return 'Quantity must be between 1 and 10,000.';
    }

    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSaved(null);

    const service = getServiceById(serviceId);

    if (!service) {
      setError('Choose an official service before submitting your enquiry.');
      return;
    }

    const phoneError = validateContactField('phone', phone);
    const messageError = validateContactField('message', message);

    if (phoneError || messageError) {
      setError([phoneError, messageError].filter(Boolean).join(' '));
      return;
    }

    const productError = validateProductForm();

    if (productError) {
      setError(productError);
      return;
    }

    if (
      !location.area.trim() ||
      !location.city.trim() ||
      !location.state.trim() ||
      !location.address.trim()
    ) {
      setError('Please complete your area, city, state and full address.');
      return;
    }

    if (
      location.area.trim().length > 100 ||
      location.city.trim().length > 100 ||
      location.state.trim().length > 100
    ) {
      setError('Area, city and state must be 100 characters or fewer.');
      return;
    }

    if (
      location.address.trim().length < 5 ||
      location.address.trim().length > 300
    ) {
      setError('Your full address must be between 5 and 300 characters.');
      return;
    }

    if (location.mapLink.trim()) {
      try {
        const url = new URL(location.mapLink.trim());

        if (!['http:', 'https:'].includes(url.protocol)) {
          throw new Error();
        }
      } catch {
        setError('Please enter a valid Google Maps link.');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/client/enquiries', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceId: service.id,
          serviceTitle: service.title,
          phone,
          message,

          area: location.area,
          city: location.city,
          state: location.state,
          address: location.address,
          mapLink: location.mapLink,

          productSelection: {
            brand: productSelection.brand,
            customBrand: productSelection.customBrand,
            productType: productSelection.productType,
            customProductType: productSelection.customProductType,
            model: productSelection.model,
            customModel: productSelection.customModel,
            quantity: Number(productSelection.quantity),
          },

          submissionId: submissionId.current,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (
        !response.ok ||
        typeof result.data?.id !== 'string' ||
        !result.data.id
      ) {
        setError(
          typeof result.error === 'string'
            ? result.error
            : 'Your enquiry could not be confirmed as saved. Please try again.'
        );
        return;
      }

      submissionId.current = createSubmissionId();

      setPhone('');
      setMessage('');
      setLocation({ ...EMPTY_LOCATION });
      setProductSelection({ ...EMPTY_PRODUCT_SELECTION });

      setSaved(result.data);

      onCreated?.(result.data);
    } catch {
      setError(
        'Your enquiry could not be confirmed as saved. Check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      className="client-enquiries-panel"
      aria-labelledby="new-enquiry-title"
    >
      <div className="client-enquiries-heading mb-4">
        <div>
          <h2 id="new-enquiry-title" className="h4 fw-bold text-dark">
            Request an IT & Security Service
          </h2>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>
            Choose a service category, select your preferred brand and equipment type,
            provide your contact details, and specify your installation or service address.
          </p>
        </div>
      </div>

      {saved ? (
        <div
          className="auth-message auth-message--success client-enquiry-success p-3 mb-4 rounded-3 border border-success bg-success-subtle text-success-emphasis"
          role="status"
        >
          <p className="d-flex align-items-center gap-2 mb-1 fw-bold">
            <CheckCircle2 size={18} aria-hidden="true" />
            Your enquiry was successfully submitted! Reference: <strong>{saved.id}</strong>
          </p>
          <p className="m-0" style={{ fontSize: '0.88rem' }}>
            Current status: <span className="badge bg-success">{saved.status === 'reviewed' ? 'Reviewed' : 'Received & Processing'}</span>. Our technical engineer will get in touch with you shortly.
          </p>
        </div>
      ) : null}

      {error ? (
        <p className="auth-message auth-message--error p-3 mb-4 rounded-3 border border-danger bg-danger-subtle text-danger" role="alert">
          {error}
        </p>
      ) : null}

      <form className="client-enquiry-form" onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label fw-semibold" htmlFor="client-enquiry-service">
            Select Official Service *
          </label>
          <select
            id="client-enquiry-service"
            className="form-select py-2"
            value={serviceId}
            onChange={handleServiceChange}
            required
            disabled={isSubmitting}
          >
            <option value="">-- Choose from our 13 official services --</option>
            {SERVICE_CATALOG.map((service) => (
              <option value={service.id} key={service.id}>
                {service.title}
              </option>
            ))}
          </select>
        </div>

        {serviceId ? (
          <div className="client-product-fields p-3 mb-4 border rounded-3 bg-light-subtle">
            <h3 className="h6 fw-bold text-dark d-flex align-items-center gap-2 mb-1">
              <ShieldCheck size={18} className="text-success" />
              Brand & Equipment Specifications
            </h3>
            <p className="text-muted mb-3" style={{ fontSize: '0.85rem' }}>
              Select the brand and hardware type you require. Choose &quot;Other / Custom&quot; if your specific model is not listed.
            </p>

            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label
                  className="form-label fw-semibold"
                  htmlFor="client-enquiry-brand"
                  style={{ fontSize: '0.88rem' }}
                >
                  Brand Selection *
                </label>
                <select
                  id="client-enquiry-brand"
                  className="form-select"
                  value={productSelection.brand}
                  onChange={handleBrandChange}
                  required
                  disabled={isSubmitting}
                >
                  <option value="">-- Choose Brand --</option>
                  {productOptions.brands.map((brand) => (
                    <option value={brand} key={brand}>
                      {brand}
                    </option>
                  ))}
                  <option value={OTHER_OPTION}>{OTHER_OPTION}</option>
                </select>
              </div>

              {productSelection.brand === OTHER_OPTION ? (
                <div className="col-12 col-md-6">
                  <label
                    className="form-label fw-semibold"
                    htmlFor="client-enquiry-custom-brand"
                    style={{ fontSize: '0.88rem' }}
                  >
                    Custom Brand Name *
                  </label>
                  <input
                    id="client-enquiry-custom-brand"
                    className="form-control"
                    type="text"
                    maxLength={100}
                    value={productSelection.customBrand}
                    onChange={handleCustomBrandChange}
                    placeholder="Enter brand name"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              ) : null}

              <div className="col-12 col-md-6">
                <label
                  className="form-label fw-semibold"
                  htmlFor="client-enquiry-product-type"
                  style={{ fontSize: '0.88rem' }}
                >
                  Product / Service Type *
                </label>
                <select
                  id="client-enquiry-product-type"
                  className="form-select"
                  value={productSelection.productType}
                  onChange={handleProductTypeChange}
                  required
                  disabled={isSubmitting}
                >
                  <option value="">-- Choose Product Type --</option>
                  {productOptions.types.map((type) => (
                    <option value={type} key={type}>
                      {type}
                    </option>
                  ))}
                  <option value={OTHER_OPTION}>{OTHER_OPTION}</option>
                </select>
              </div>

              {productSelection.productType === OTHER_OPTION ? (
                <div className="col-12 col-md-6">
                  <label
                    className="form-label fw-semibold"
                    htmlFor="client-enquiry-custom-type"
                    style={{ fontSize: '0.88rem' }}
                  >
                    Custom Product Type *
                  </label>
                  <input
                    id="client-enquiry-custom-type"
                    className="form-control"
                    type="text"
                    maxLength={100}
                    value={productSelection.customProductType}
                    onChange={handleCustomProductTypeChange}
                    placeholder="Describe equipment type"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              ) : null}

              <div className="col-12 col-md-6">
                <label
                  className="form-label fw-semibold"
                  htmlFor="client-enquiry-model"
                  style={{ fontSize: '0.88rem' }}
                >
                  Model / Variant *
                </label>
                <select
                  id="client-enquiry-model"
                  className="form-select"
                  value={productSelection.model}
                  onChange={handleModelChange}
                  required
                  disabled={
                    isSubmitting ||
                    !productSelection.brand ||
                    !productSelection.productType ||
                    (productSelection.brand === OTHER_OPTION &&
                      !productSelection.customBrand.trim()) ||
                    (productSelection.productType === OTHER_OPTION &&
                      !productSelection.customProductType.trim())
                  }
                >
                  <option value="">-- Choose Model --</option>
                  {availableModels.map((model) => (
                    <option value={model} key={model}>
                      {model}
                    </option>
                  ))}
                  <option value="Standard / Recommended Configuration">
                    Standard / Recommended Configuration
                  </option>
                  <option value={OTHER_OPTION}>{OTHER_OPTION}</option>
                </select>
              </div>

              {productSelection.model === OTHER_OPTION ? (
                <div className="col-12 col-md-6">
                  <label
                    className="form-label fw-semibold"
                    htmlFor="client-enquiry-custom-model"
                    style={{ fontSize: '0.88rem' }}
                  >
                    Custom Model / Spec *
                  </label>
                  <input
                    id="client-enquiry-custom-model"
                    className="form-control"
                    type="text"
                    maxLength={100}
                    value={productSelection.customModel}
                    onChange={(event) =>
                      updateProductSelection('customModel', event.target.value)
                    }
                    placeholder="Enter specific model or part number"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              ) : null}

              <div className="col-12 col-md-6">
                <label
                  className="form-label fw-semibold"
                  htmlFor="client-enquiry-quantity"
                  style={{ fontSize: '0.88rem' }}
                >
                  Quantity / Units Required *
                </label>
                <input
                  id="client-enquiry-quantity"
                  className="form-control"
                  type="number"
                  min="1"
                  max="10000"
                  step="1"
                  value={productSelection.quantity}
                  onChange={(event) =>
                    updateProductSelection('quantity', event.target.value)
                  }
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>
        ) : null}

        <div className="mb-3">
          <label className="form-label fw-semibold" htmlFor="client-enquiry-phone">
            Direct Phone Number *
          </label>
          <input
            id="client-enquiry-phone"
            className="form-control py-2"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            minLength={10}
            maxLength={20}
            placeholder="e.g. 9876543210"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="client-location-fields p-3 mb-4 border rounded-3 bg-light-subtle">
          <h3 className="h6 fw-bold text-dark mb-1">
            Service & Site Location (Karnataka)
          </h3>
          <p className="text-muted mb-3" style={{ fontSize: '0.85rem' }}>
            Where should our technical engineers visit for the installation or service?
          </p>

          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold" htmlFor="client-enquiry-area" style={{ fontSize: '0.88rem' }}>
                Area / Locality *
              </label>
              <input
                id="client-enquiry-area"
                className="form-control"
                name="area"
                type="text"
                maxLength={100}
                autoComplete="address-level3"
                placeholder="e.g. Old Chandapura / Indiranagar / Hebbal"
                value={location.area}
                onChange={updateLocation}
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold" htmlFor="client-enquiry-city" style={{ fontSize: '0.88rem' }}>
                City *
              </label>
              <input
                id="client-enquiry-city"
                className="form-control"
                name="city"
                type="text"
                maxLength={100}
                autoComplete="address-level2"
                placeholder="e.g. Bangalore / Mysore / Mangalore"
                value={location.city}
                onChange={updateLocation}
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold" htmlFor="client-enquiry-state" style={{ fontSize: '0.88rem' }}>
                State *
              </label>
              <input
                id="client-enquiry-state"
                className="form-control"
                name="state"
                type="text"
                maxLength={100}
                autoComplete="address-level1"
                placeholder="Karnataka"
                value={location.state}
                onChange={updateLocation}
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold" htmlFor="client-enquiry-map" style={{ fontSize: '0.88rem' }}>
                Google Maps Link <span className="text-muted fw-normal">(Optional)</span>
              </label>
              <input
                id="client-enquiry-map"
                className="form-control"
                name="mapLink"
                type="url"
                maxLength={500}
                placeholder="https://maps.app.goo.gl/..."
                value={location.mapLink}
                onChange={updateLocation}
                disabled={isSubmitting}
              />
            </div>

            <div className="col-12">
              <label className="form-label fw-semibold" htmlFor="client-enquiry-address" style={{ fontSize: '0.88rem' }}>
                Complete Address with PIN Code *
              </label>
              <textarea
                id="client-enquiry-address"
                className="form-control"
                name="address"
                rows={3}
                minLength={5}
                maxLength={300}
                autoComplete="street-address"
                placeholder="Door / Flat No., Building Name, Street, Landmark and PIN code"
                value={location.address}
                onChange={updateLocation}
                required
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>

        <div className="mb-4">
          <label className="form-label fw-semibold" htmlFor="client-enquiry-message">
            Detailed Service / Installation Requirements *
          </label>
          <textarea
            id="client-enquiry-message"
            className="form-control"
            rows={4}
            minLength={10}
            maxLength={1000}
            required
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            disabled={isSubmitting}
            placeholder="Please share specific requirements, such as number of points, cable length, issues experienced, or preferred site visit time."
          />
        </div>

        <button
          className="btn btn-success btn-lg w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold py-3"
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          style={{ borderRadius: '8px' }}
        >
          <Send size={18} aria-hidden="true" />
          {isSubmitting ? 'Submitting Service Request…' : 'Submit Service Request'}
        </button>
      </form>
    </section>
  );
}

export default function ClientEnquiries({
  initialServiceId = '',
  showForm = false,
}) {
  const [enquiries, setEnquiries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const creationVersion = useRef(0);
  const locallyCreated = useRef(new Map());

  useEffect(() => {
    const controller = new AbortController();
    const versionAtRequestStart = creationVersion.current;

    setIsLoading(true);
    setLoadError('');

    fetch('/api/client/enquiries', {
      cache: 'no-store',
      credentials: 'same-origin',
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            result.error || 'Your service enquiries could not be loaded.'
          );
        }

        if (!Array.isArray(result.data)) {
          throw new Error('The enquiry status response was invalid.');
        }

        return result.data;
      })
      .then((data) => {
        if (controller.signal.aborted) return;

        setEnquiries((current) => {
          const createdWhileLoading = current.filter(
            (item) =>
              (locallyCreated.current.get(item.id) || 0) >
              versionAtRequestStart
          );

          const createdIds = new Set(
            createdWhileLoading.map((item) => item.id)
          );

          return [
            ...createdWhileLoading,
            ...data.filter((item) => !createdIds.has(item.id)),
          ].slice(0, 50);
        });
      })
      .catch((fetchError) => {
        if (!controller.signal.aborted) {
          setLoadError(
            fetchError.message ||
              'Your service enquiries could not be loaded.'
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  function addEnquiry(enquiry) {
    creationVersion.current += 1;
    locallyCreated.current.set(enquiry.id, creationVersion.current);

    setEnquiries((current) =>
      [
        enquiry,
        ...current.filter((item) => item.id !== enquiry.id),
      ].slice(0, 50)
    );
  }

  return (
    <>
      {showForm ? (
        <ClientEnquiryForm
          initialServiceId={initialServiceId}
          onCreated={addEnquiry}
        />
      ) : null}

      <section
        className="client-enquiries-panel mt-5 pt-4 border-top"
        aria-labelledby="client-enquiries-title"
      >
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <div>
            <h2 id="client-enquiries-title" className="h4 fw-bold text-dark m-0">
              Your Service Requests & History
            </h2>
            <p className="text-muted m-0" style={{ fontSize: '0.9rem' }}>
              Track the progress, status, and engineering updates for all your submitted enquiries.
            </p>
          </div>

          <div className="d-flex align-items-center gap-2">
            <button
              className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 px-3 py-2 fw-semibold"
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              disabled={isLoading}
              aria-busy={isLoading}
              style={{ borderRadius: '6px' }}
            >
              <RefreshCw size={15} aria-hidden="true" className={isLoading ? 'spin' : ''} /> Refresh
            </button>

            {!showForm ? (
              <Link
                className="btn btn-success btn-sm d-flex align-items-center gap-1 px-3 py-2 fw-semibold"
                href="/client/enquiries/new"
                style={{ borderRadius: '6px' }}
              >
                <span>Request a Service</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </div>

        {isLoading ? (
          <div className="p-4 text-center text-muted border rounded-3 bg-light-subtle" role="status">
            Loading your service requests…
          </div>
        ) : null}

        {loadError ? (
          <p className="auth-message auth-message--error p-3 rounded-3 border border-danger bg-danger-subtle text-danger" role="alert">
            {loadError}
          </p>
        ) : null}

        {!isLoading && !loadError && enquiries.length === 0 ? (
          <div className="p-5 text-center text-muted border rounded-3 bg-light-subtle">
            <p className="m-0 fw-semibold">You have not submitted any service requests yet.</p>
            <p className="small text-secondary mt-1">Submit your first request above to get dedicated support from BL Technologys engineers.</p>
          </div>
        ) : null}

        {!isLoading && !loadError && enquiries.length > 0 ? (
          <div className="table-responsive border rounded-3 bg-white">
            <table className="table align-middle m-0">
              <thead className="table-light">
                <tr>
                  <th scope="col" className="py-3 px-4 fw-bold text-secondary text-uppercase" style={{ fontSize: '0.78rem' }}>Service</th>
                  <th scope="col" className="py-3 px-4 fw-bold text-secondary text-uppercase" style={{ fontSize: '0.78rem' }}>Submitted Date</th>
                  <th scope="col" className="py-3 px-4 fw-bold text-secondary text-uppercase" style={{ fontSize: '0.78rem' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((enquiry) => (
                  <tr key={enquiry.id}>
                    <td className="py-3 px-4">
                      <div className="fw-bold text-dark">{enquiry.service || enquiry.serviceTitle || 'Service Request'}</div>
                      <div className="text-muted small">Ref: {enquiry.id}</div>
                    </td>
                    <td className="py-3 px-4 text-muted small">
                      <span className="d-inline-flex align-items-center gap-1">
                        <Clock3 size={14} />
                        {formatDate(enquiry.createdAt)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`badge ${
                          enquiry.status === 'reviewed' || enquiry.status === 'completed'
                            ? 'bg-success'
                            : enquiry.status === 'in_progress'
                            ? 'bg-primary'
                            : 'bg-warning text-dark'
                        } px-2 py-1 fw-semibold`}
                        style={{ fontSize: '0.75rem', borderRadius: '4px' }}
                      >
                        {enquiry.status === 'reviewed'
                          ? 'Reviewed & Scheduled'
                          : enquiry.status === 'completed'
                          ? 'Completed'
                          : enquiry.status === 'in_progress'
                          ? 'Engineer Assigned'
                          : 'Received'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </>
  );
}
