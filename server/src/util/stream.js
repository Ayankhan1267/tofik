import { StreamClient } from '@stream-io/node-sdk';
import config from '../config/config.js';

const streamClient = new StreamClient(config.stream.apiKey, config.stream.apiSecret);

export default streamClient;
