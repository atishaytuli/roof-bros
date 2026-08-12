import Grid from '~/components/layouts/Grid';
import { Image } from '~/components/Image';

export default function ImageRow({ imageUrls }: { imageUrls: string[] }) {
  return (
    <Grid.Row gapSize="md">
      {imageUrls?.map((url, index) => (
        <Grid.Item key={`index:` + index} colSpan="4">
          <Image
            src={url}
            alt={`Aerial view of rooftops ${index + 1}`}
            radius="md"
            className="w-full h-48 object-cover"
          />
        </Grid.Item>
      ))}
    </Grid.Row>
  );
}
