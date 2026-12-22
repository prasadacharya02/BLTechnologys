// next-app/app/products/page.js
import Clients from '../../components/Clients';

export const metadata = {
  title: 'Products & Technology Partners | BL Technologys',
  description:
    'Authorized technology and brand partners deployed by BL Technologys for CCTV, biometrics, networking, and security solutions.',
};

export default function ProductsPage() {
  return (
    <main className="section bg-light py-5 min-vh-100">
      <div className="container py-4">
        <Clients clients={[]} showPartners={true} />
      </div>
    </main>
  );
}
