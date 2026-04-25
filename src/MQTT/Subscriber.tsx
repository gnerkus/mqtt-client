const Subscriber = ({sub, unSub}) => {

    // topic & QoS for MQTT subscribing
    const record = {
        topic: 'testtopic/react',
        qos: 0,
    }

    const onFinish = () => {
        sub(record)
    }

    const handleUnsub = () => {
        unSub(record)
    }

    return (
        <div>
            <button onClick={onFinish}>Sub</button>
            <button onClick={handleUnsub}>Unsub</button>
        </div>
    )
}

export default Subscriber