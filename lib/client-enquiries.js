
import 'server-only';
import { ObjectId } from 'mongodb';
import { getServiceById } from '../data/siteData';
import { validateContactPayload } from './contact-validation';
import { buildContactDocument } from './contact-schema';
import { PRODUCT_CATALOGUE, OTHER_OPTION } from '../data/productCatalogue';

export const CLIENT_ENQUIRY_TYPE = 'client_service';

const ALLOWED_FIELDS = new Set([
  'serviceId',
  'phone',
  'message',
  'submissionId',
  'area',
  'city',
  'state',
  'address',
  'mapLink',
  'productSelection',
]);

const PRODUCT_SELECTION_FIELDS = new Set([
  'brand',
  'customBrand',
  'productType',
  'customProductType',
  'model',
  'customModel',
  'quantity',
]);

function cleanLocationField(value) {
  return typeof value === 'string'
    ? value.normalize('NFC')
        .replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    : '';
}

function cleanSelectionText(value) {
  return typeof value === 'string'
    ? value.normalize('NFC')
        .replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    : '';
}

function validateLocation(body) {
  const location = {
    area: cleanLocationField(body.area),
    city: cleanLocationField(body.city),
    state: cleanLocationField(body.state),
    address: cleanLocationField(body.address),
    mapLink: cleanLocationField(body.mapLink),
  };

  const requiredFields = [
    ['area', 'Please enter your area or locality.'],
    ['city', 'Please enter your city.'],
    ['state', 'Please enter your state.'],
    ['address', 'Please enter your full service address.'],
  ];

  for (const [field, error] of requiredFields) {
    if (!location[field]) {
      return { ok: false, error };
    }
  }

  if (
    location.area.length > 100 ||
    location.city.length > 100 ||
    location.state.length > 100
  ) {
    return {
      ok: false,
      error: 'Area, city and state must be 100 characters or fewer.',
    };
  }

  if (location.address.length < 5 || location.address.length > 300) {
    return {
      ok: false,
      error: 'The full address must be between 5 and 300 characters.',
    };
  }

  if (location.mapLink) {
    if (location.mapLink.length > 500) {
      return {
        ok: false,
        error: 'The Google Maps link is too long.',
      };
    }

    try {
      const url = new URL(location.mapLink);

      if (!['https:', 'http:'].includes(url.protocol)) {
        throw new Error();
      }
    } catch {
      return {
        ok: false,
        error: 'Enter a valid Google Maps link.',
      };
    }
  }

  return { ok: true, location };
}

function validateProductSelection(value, serviceId) {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value)
  ) {
    return {
      ok: false,
      error: 'Please complete the product selection.',
    };
  }

  if (
    Object.keys(value).some(
      (key) => !PRODUCT_SELECTION_FIELDS.has(key)
    )
  ) {
    return {
      ok: false,
      error: 'The product selection contains unsupported fields.',
    };
  }

  const catalogue = PRODUCT_CATALOGUE[serviceId];

  if (!catalogue) {
    return {
      ok: false,
      error: 'Product options are not configured for this service yet.',
    };
  }

  const brand = cleanSelectionText(value.brand);
  const customBrand = cleanSelectionText(value.customBrand);

  const productType = cleanSelectionText(value.productType);
  const customProductType = cleanSelectionText(value.customProductType);

  const model = cleanSelectionText(value.model);
  const customModel = cleanSelectionText(value.customModel);

  const quantity = value.quantity;

  if (
    !brand ||
    !productType ||
    !model ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > 10000
  ) {
    return {
      ok: false,
      error: 'Please complete the brand, product type, model and quantity.',
    };
  }

  // Validate brand
  if (brand === OTHER_OPTION) {
    if (!customBrand || customBrand.length > 100) {
      return {
        ok: false,
        error: 'Please enter a valid custom brand.',
      };
    }
  } else if (!catalogue.brands.includes(brand)) {
    return {
      ok: false,
      error: 'Please select a valid brand.',
    };
  }

  // Validate product type
  if (productType === OTHER_OPTION) {
    if (!customProductType || customProductType.length > 100) {
      return {
        ok: false,
        error: 'Please enter a valid custom product type.',
      };
    }
  } else if (!catalogue.types.includes(productType)) {
    return {
      ok: false,
      error: 'Please select a valid product type.',
    };
  }

  const selectedBrand = brand === OTHER_OPTION
    ? customBrand
    : brand;

  const selectedType = productType === OTHER_OPTION
    ? customProductType
    : productType;

  // Only models explicitly configured in the catalogue are accepted.
  const verifiedModels =
    catalogue.models?.[selectedBrand]?.[selectedType] || [];

  // Validate model
  if (model === OTHER_OPTION) {
    if (!customModel || customModel.length > 100) {
      return {
        ok: false,
        error: 'Please enter a valid custom model.',
      };
    }
  } else if (!verifiedModels.includes(model)) {
    return {
      ok: false,
      error: 'Please select a verified model or choose Other / Custom.',
    };
  }

  return {
    ok: true,
    productSelection: {
      brand,
      customBrand: brand === OTHER_OPTION ? customBrand : '',

      productType,
      customProductType:
        productType === OTHER_OPTION ? customProductType : '',

      model,
      customModel: model === OTHER_OPTION ? customModel : '',

      quantity,
    },
  };
}

export function validateClientEnquiryPayload(body, session) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      ok: false,
      error: 'Please provide valid enquiry details.',
    };
  }

  if (Object.keys(body).some((key) => !ALLOWED_FIELDS.has(key))) {
    return {
      ok: false,
      error: 'The enquiry contains unsupported fields.',
    };
  }

  // Validate ordinary text fields.
  for (const field of ALLOWED_FIELDS) {
    if (field === 'productSelection') continue;

    if (
      body[field] !== undefined &&
      typeof body[field] !== 'string'
    ) {
      return {
        ok: false,
        error: `The ${field} field must be text.`,
      };
    }
  }

  const service = getServiceById(body.serviceId);

  if (!service) {
    return {
      ok: false,
      error: 'Choose a valid service from the list.',
    };
  }

  if (
    session?.role !== 'client' ||
    typeof session.fullName !== 'string' ||
    typeof session.email !== 'string'
  ) {
    return {
      ok: false,
      error: 'A valid Client account is required.',
    };
  }

  const locationValidation = validateLocation(body);

  if (!locationValidation.ok) {
    return locationValidation;
  }

  // Optional for backward compatibility with older enquiries.
  // New enquiry forms should always submit productSelection.
  let productSelection = null;

  if (body.productSelection !== undefined) {
    const selectionValidation = validateProductSelection(
      body.productSelection,
      service.id
    );

    if (!selectionValidation.ok) {
      return selectionValidation;
    }

    productSelection = selectionValidation.productSelection;
  }

  const contactValidation = validateContactPayload({
    name: session.fullName,
    email: session.email,
    phone: body.phone,
    service: service.title,
    message: body.message,
    ...(body.submissionId === undefined
      ? {}
      : { submissionId: body.submissionId }),
  });

  if (!contactValidation.ok) {
    return contactValidation;
  }

  return {
    ok: true,
    contact: contactValidation.contact,
    location: locationValidation.location,
    serviceId: service.id,
    productSelection,
    submissionId: contactValidation.submissionId,
  };
}

export function buildClientEnquiryDocument(
  validated,
  session,
  createdAt = new Date()
) {
  if (
    !validated?.ok ||
    session?.role !== 'client' ||
    typeof session.userId !== 'string' ||
    !/^[a-f\d]{24}$/i.test(session.userId) ||
    !ObjectId.isValid(session.userId)
  ) {
    throw new Error(
      'A validated Client enquiry and account are required.'
    );
  }

  return {
    ...buildContactDocument(
      validated.contact,
      validated.submissionId,
      createdAt
    ),

    enquiry_type: CLIENT_ENQUIRY_TYPE,
    service_id: validated.serviceId,
    client_user_id: new ObjectId(session.userId),
    location: validated.location,

    ...(validated.productSelection
      ? { product_selection: validated.productSelection }
      : {}),
  };
}

export function clientEnquiryOwnerId(session) {
  if (
    session?.role !== 'client' ||
    typeof session.userId !== 'string' ||
    !/^[a-f\d]{24}$/i.test(session.userId) ||
    !ObjectId.isValid(session.userId)
  ) {
    return null;
  }

  return new ObjectId(session.userId);
}

export function serializeClientEnquiry(document) {
  const id = typeof document?._id?.toHexString === 'function'
    ? document._id.toHexString()
    : typeof document?._id === 'string'
      ? document._id
      : '';

  const createdAt = document?.created_at instanceof Date
    ? document.created_at
    : new Date(document?.created_at);

  const location = document?.location || {};

  const selection = document?.product_selection || null;

  return {
    id: /^[a-f\d]{24}$/i.test(id) ? id : '',

    service: typeof document?.service === 'string'
      ? document.service
      : '',

    status: document?.status === 'reviewed'
      ? 'reviewed'
      : 'new',

    createdAt: Number.isNaN(createdAt.getTime())
      ? null
      : createdAt.toISOString(),

    location: {
      area: typeof location.area === 'string' ? location.area : '',
      city: typeof location.city === 'string' ? location.city : '',
      state: typeof location.state === 'string' ? location.state : '',
      address: typeof location.address === 'string' ? location.address : '',
      mapLink: typeof location.mapLink === 'string' ? location.mapLink : '',
    },

    productSelection: selection
      ? {
          brand: typeof selection.brand === 'string'
            ? selection.brand
            : '',

          customBrand: typeof selection.customBrand === 'string'
            ? selection.customBrand
            : '',

          productType: typeof selection.productType === 'string'
            ? selection.productType
            : '',

          customProductType:
            typeof selection.customProductType === 'string'
              ? selection.customProductType
              : '',

          model: typeof selection.model === 'string'
            ? selection.model
            : '',

          customModel: typeof selection.customModel === 'string'
            ? selection.customModel
            : '',

          quantity: Number.isSafeInteger(selection.quantity)
            ? selection.quantity
            : null,
        }
      : null,
  };
}
