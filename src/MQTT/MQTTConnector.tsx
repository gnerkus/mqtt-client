import mqtt from 'mqtt'
import {createContext, useEffect, useState} from "react";
import Connection from "./Connection.tsx";
import Subscriber from "./Subscriber.tsx";

type Payload = {
    topic: string;
    message: string;
}

export const QosOption = createContext([])
// https://github.com/mqttjs/MQTT.js#qos
const qosOption = [
    {
        label: '0',
        value: 0,
    },
    {
        label: '1',
        value: 1,
    },
    {
        label: '2',
        value: 2,
    },
]

const MQTTConnector = () => {
    const [client, setClient] = useState(null)
    const [isSubed, setIsSub] = useState(false)
    const [connectStatus, setConnectStatus] = useState('Connect')
    const [messages, setMessages] = useState<Payload[]>([])

    const mqttConnect = (host, mqttOptions) => {
        setConnectStatus('Connecting')
        /**
         * if protocol is "ws", connectUrl = "ws://broker.emqx.io:8083/mqtt"
         * if protocol is "wss", connectUrl = "wss://broker.emqx.io:8084/mqtt"
         *
         * /mqtt: MQTT-WebSocket uniformly uses /path as the connection path,
         * which should be specified when connecting, and the path used on EMQX is /mqtt.
         *
         * for more details about "mqtt.connect" method & options,
         * please refer to https://github.com/mqttjs/MQTT.js#mqttconnecturl-options
         */
        setClient(mqtt.connect(host, mqttOptions))
    }

    useEffect(() => {
        if (client) {
            // https://github.com/mqttjs/MQTT.js#event-connect
            client.on('connect', () => {
                setConnectStatus('Connected')
                console.log('connection successful')
            })

            // https://github.com/mqttjs/MQTT.js#event-error
            client.on('error', (err) => {
                console.error('Connection error: ', err)
                client.end()
            })

            // https://github.com/mqttjs/MQTT.js#event-reconnect
            client.on('reconnect', () => {
                setConnectStatus('Reconnecting')
            })

            // https://github.com/mqttjs/MQTT.js#event-message
            client.on('message', (topic, message) => {
                const payload = { topic, message: message.toString() }
                setMessages(messages => [...messages, payload])
                console.log(`received message: ${message} from topic: ${topic}`)
            })
        }
    }, [client])

    // disconnect
    // https://github.com/mqttjs/MQTT.js#mqttclientendforce-options-callback
    const mqttDisconnect = () => {
        if (client) {
            try {
                client.end(false, () => {
                    setConnectStatus('Connect')
                    console.log('disconnected successfully')
                })
            } catch (error) {
                console.log('disconnect error:', error)
            }
        }
    }

    const mqttSub = (subscription) => {
        if (client) {
            // topic & QoS for MQTT subscribing
            const { topic, qos } = subscription
            // subscribe topic
            // https://github.com/mqttjs/MQTT.js#mqttclientsubscribetopictopic-arraytopic-object-options-callback
            client.subscribe(topic, { qos }, (error) => {
                if (error) {
                    console.log('Subscribe to topics error', error)
                    return
                }
                console.log(`Subscribe to topics: ${topic}`)
                setIsSub(true)
            })
        }
    }

    // unsubscribe topic
    // https://github.com/mqttjs/MQTT.js#mqttclientunsubscribetopictopic-array-options-callback
    const mqttUnSub = (subscription) => {
        if (client) {
            const { topic, qos } = subscription
            client.unsubscribe(topic, { qos }, (error) => {
                if (error) {
                    console.log('Unsubscribe error', error)
                    return
                }
                console.log(`unsubscribed topic: ${topic}`)
                setIsSub(false)
            })
        }
    }

    return (
        <>
            <Connection
                connect={mqttConnect}
                disconnect={mqttDisconnect}
            />
            <Subscriber
                sub={mqttSub}
                unSub={mqttUnSub}
            />
            <div>
                <ul>
                    {messages.map((message) => {
                        return <div>
                            <p>{message.topic}</p>
                            <p>{message.message}</p>
                        </div>
                    })}
                </ul>
            </div>
        </>
    )
}

export default MQTTConnector