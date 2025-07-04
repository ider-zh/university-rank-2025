
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import type { SocialLink } from '~/types/university';
import { Linkedin, X as XIcon } from 'lucide-react';
import { SiMeta, SiFacebook, SiYoutube, SiBilibili, SiInstagram, SiSinaweibo } from '@icons-pack/react-simple-icons';
import { useTranslations } from 'next-intl';

interface Props {
  socials: SocialLink[];
}

const socialIcons = {
  meta: <SiMeta className="h-4 w-4" />,
  facebook: <SiFacebook className="h-4 w-4" />,
  x: <XIcon className="h-4 w-4" />,
  linkedin: <Linkedin className="h-4 w-4" />,
  youtube: <SiYoutube className="h-4 w-4" />,
  bilibili: <SiBilibili className="h-4 w-4" />,
  instagram: <SiInstagram className="h-4 w-4" />,
  weibo: <SiSinaweibo className="h-4 w-4" />,
};

const Socials: React.FC<Props> = ({ socials }) => {
  const t = useTranslations();
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{t('social-media')}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {socials.map((social) => (
            <Button key={social.platform} variant="outline" asChild>
              <a href={social.url} target="_blank" rel="noopener noreferrer" aria-label={social.platform} className="flex items-center gap-2 px-3">
                {socialIcons[social.platform]}
                {/* <span className="capitalize">{social.platform}</span> */}
              </a>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default Socials;
