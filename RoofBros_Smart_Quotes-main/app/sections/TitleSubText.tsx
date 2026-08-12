import { Title } from '~/components/Title';
import { Text } from '~/components/Text';
import Grid from '~/components/layouts/Grid';

export default function TitleSubText({ title, subText }: { title?: string; subText?: string }) {
  return (
    <Grid gapSize="xl">
      <Grid.Item>
        <Title level="h2" mobileSize="2xl" className="text-center leading-none">
          {title}
        </Title>
      </Grid.Item>
      <Grid.Item>
        <Text size="sm" className="text-center" weight="normal">
          {subText}
        </Text>
      </Grid.Item>
    </Grid>
  );
}
