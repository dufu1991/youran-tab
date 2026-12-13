import { marked } from 'marked';
import changelog from '../../CHANGELOG.md?raw';
import { version } from '../../package.json';

export default marked(changelog.replaceAll('__APP_VERSION__', version));
