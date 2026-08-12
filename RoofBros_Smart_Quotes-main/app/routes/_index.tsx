// app/routes/_index.tsx
import { json, type LoaderFunctionArgs } from '@remix-run/node';
import { useLoaderData } from '@remix-run/react';
import { useState } from 'react';
import { DottedDivider } from '~/components/DottedDivider';
import { Page } from '~/components/layouts/Page';
import Section from '~/components/layouts/Section';
import Hero from '~/sections/Hero';
import ImageLeftTextRightCTA from '~/sections/ImageLeftTextRightCTA';
import ImageRow from '~/sections/ImageRow';
import TitleSubText from '~/sections/TitleSubText';

// Loader function for initial data
export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const address = url.searchParams.get('address');

  return json({
    address: address || null,
    imageUrl: null,
    error: null,
  });
}

export default function Index() {
  const loaderData = useLoaderData<typeof loader>();
  const [isHeroAnimating, setIsHeroAnimating] = useState(false);

  const handleAnimationStateChange = (isAnimating: boolean) => {
    setIsHeroAnimating(isAnimating);
  };

  return (
    <Page>
      <Section>
        <Hero
          initialAddress={loaderData.address}
          initialImageUrl={loaderData.imageUrl}
          roofData={undefined}
          isSubmitting={false}
          onAnimationStateChange={handleAnimationStateChange}
        />
      </Section>
      <Section
        className={`transition-transform duration-500 ease-in-out ${
          isHeroAnimating ? 'translate-y-16' : 'translate-y-0'
        }`}
      >
        <DottedDivider />
      </Section>
      <Section
        className={`transition-transform duration-500 ease-in-out ${
          isHeroAnimating ? 'translate-y-16' : 'translate-y-0'
        }`}
      >
        <TitleSubText
          title="AI-Powered Accuracy With Smart Estimations"
          subText="Our AI-powered roof quoting system uses advanced technology and high-resolution Nearmap imagery to generate fast and accurate estimates. While we strive for precision, factors such as image quality, obstructions, and roof complexity may occasionally affect measurements. In some cases, manual verification may be required to ensure the most accurate quote. Our team is always available to review and refine estimates as needed, giving you confidence in your roofing project."
        />
      </Section>
      <Section>
        <ImageRow
          imageUrls={[
            'https://images.unsplash.com/photo-1476385822777-70eabacbd41f?q=80&w=3174&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
            'https://plus.unsplash.com/premium_photo-1661902237265-d4322aded2c9?q=80&w=3174&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
            'https://images.unsplash.com/photo-1523329786614-262103948d19?q=80&w=3174&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
          ]}
        />
      </Section>
      <Section>
        <ImageLeftTextRightCTA
          title="Save Time, Skip The Hassle"
          imageUrl="/images/bird-on-roof.png"
          subText="Getting a roof quote has never been easier. Our AI-powered system eliminates the need for on-site visits and manual measurements, delivering fast and accurate estimates in minutes. Homeowners save time, roofing professionals streamline their workflow, and projects move forward faster. By leveraging high-resolution Nearmap imagery, our tool reduces back-and-forth, minimises guesswork, and gets you closer to your final quote—effortlessly."
        />
      </Section>
    </Page>
  );
}
