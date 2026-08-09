import { supabase } from '../lib/supabase.js';

export async function trackLinkClick(linkType, branch) {
  console.log('Tracking click');

  try {
    const { error } = await supabase
      .from('link_clicks')
      .insert({
        type: linkType,
        branch,
      });

    if (error) {
      console.error(error.code, error.message);
      return;
    }

    console.log('Tracking success');
  } catch (error) {
    console.error(error?.code ?? 'unknown', error?.message ?? String(error));
  }
}
