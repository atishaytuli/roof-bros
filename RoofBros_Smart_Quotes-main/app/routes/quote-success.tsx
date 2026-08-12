import { Link } from '@remix-run/react';
import { Page } from '~/components/layouts/Page';
import Section from '~/components/layouts/Section';
import { Title } from '~/components/Title';
import { Text } from '~/components/Text';

export default function QuoteSuccess() {
  return (
    <Page>
      <Section>
        <div className="max-w-4xl mx-auto">
          {/* Success Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <Title level="h1" size="2xl" className="mb-2">
              Quote Request Submitted Successfully!
            </Title>
            <Text variant="body" size="lg" className="text-gray-600">
              Thank you for your interest in our roofing services. We&apos;ll contact you within 24 hours.
            </Text>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="https://www.roofbros.com.au"
              reloadDocument
              className="bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors text-center"
            >
              Back to Home
            </Link>
            <Link
              to="/"
              className="px-6 py-3 rounded-lg font-medium border-primary text-primary hover:bg-primary/10 transition-colors border-2 text-center"
            >
              Get Another Quote
            </Link>
          </div>
        </div>
      </Section>
    </Page>
  );
}
