import Grid from '~/components/layouts/Grid';
import { Image } from '~/components/Image';
import { Text } from '~/components/Text';
import { Title } from '~/components/Title';
import { Button } from '~/components/Button';

export default function ImageLeftTextRightCTA({
  imageUrl,
  title,
  subText,
  onClick,
}: {
  imageUrl: string;
  title?: string;
  subText?: string;
  onClick?: () => void;
}) {
  return (
    <Grid.Row>
      <Grid.Left>
        <Image src={imageUrl} alt="Bird on A Roof" />
      </Grid.Left>
      <Grid.Right className="flex flex-col justify-center items-start">
        <Title level="h3" size="xl" mobileSize="2xl" className="leading-none mt-6">
          {title}
        </Title>
        <Text size="sm" className="mt-5" weight="normal">
          {subText}
        </Text>
        <Button href="/" variant="secondary" className="mt-6" onClick={onClick}>
          Get Started
        </Button>
      </Grid.Right>
    </Grid.Row>
  );
}
