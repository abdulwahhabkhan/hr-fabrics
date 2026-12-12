import React, { useState } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { Inertia } from '@/util/Inertia';
import { Icon } from '@iconify/react';
import { UNIT_THAAN, UNITS, useStockLocations } from '@/util/util';
import pickBy from 'lodash/pickBy';
import inventories from '@/routes/stocks/inventories';

export const InventoryFilter = ({ filters }) => {
    const [processing, setProcessing] = useState(false);
    const [units, setUnits] = useState(UNITS);
    const { locations } = useStockLocations();
    const {
        register,
        formState: { errors },
        handleSubmit,
        watch,
    } = useForm({ defaultValues: filters });
    const options = {
        onFinish: () => {
            setProcessing(false);
        },
    };
    const values = watch();
    const unit = watch('unit');
    const sendRequest = async (data) => {
        const post_data = { ...data };
        setProcessing(true);
        Inertia.get(inventories.index().url, post_data, options);
    };

    return (
        <>
            <form action="" className="" onSubmit={handleSubmit(sendRequest)}>
                <Row>
                    <Col lg={3}>
                        <Form.Group className="mb-3">
                            <Form.Label>Product:</Form.Label>
                            <Form.Control
                                {...register('name')}
                                isInvalid={errors.name}
                            />
                        </Form.Group>
                    </Col>
                    <Col lg={2}>
                        <Form.Group className="mb-3">
                            <Form.Label>Location:</Form.Label>
                            <Form.Control
                                className={'form-select'}
                                as={'select'}
                                {...register('location')}
                            >
                                <option value="">All Locations</option>
                                {locations.map(({ id, name }) => (
                                    <option key={id} value={id}>
                                        {name}
                                    </option>
                                ))}
                            </Form.Control>
                        </Form.Group>
                    </Col>
                    <Col lg={2}>
                        <Form.Group className="mb-3">
                            <Form.Label>Unit:</Form.Label>
                            <Form.Control
                                className={'form-select'}
                                as={'select'}
                                {...register('unit')}
                                isInvalid={errors.unit}
                            >
                                <option key={'none'} value="">
                                    Select Size
                                </option>
                                {units &&
                                    units.map((value, index) => {
                                        return (
                                            <option key={value}>{value}</option>
                                        );
                                    })}
                            </Form.Control>
                        </Form.Group>
                    </Col>
                    {unit && unit !== UNIT_THAAN && (
                        <Col lg={2}>
                            <Form.Group className="mb-3">
                                <Form.Label>Size:</Form.Label>
                                <Form.Control
                                    {...register('size')}
                                    isInvalid={errors.size}
                                />
                            </Form.Group>
                        </Col>
                    )}

                    <Col lg={2}>
                        <Form.Group className="mb-3">
                            <Form.Label>&nbsp;</Form.Label>
                            <br />
                            <Button type={'submit'} variant={'white'}>
                                <Icon icon={'andrsrxn:database-search'} />{' '}
                                &nbsp; Search
                            </Button>
                            &nbsp;
                            {Object.keys(pickBy(values)).length > 0 && (
                                <Button
                                    variant={'white'}
                                    onClick={() => sendRequest({})}
                                >
                                    <Icon icon={'solar:restart-bold-duotone'} />{' '}
                                    &nbsp; Reset
                                </Button>
                            )}
                        </Form.Group>
                    </Col>
                </Row>
            </form>
        </>
    );
};
