import React from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import { Inertia } from '@/util/Inertia';
import { Icon } from '@iconify/react';
import { usePage } from '@/util/Inertia';
import Select from 'react-select';
import { useStockLocations } from '@/util/util';
import stocks from '@/routes/stocks';

export const ProductSearchFilter = ({ filters }) => {
    const { products, product } = usePage().props;
    const { locations } = useStockLocations();
    const {
        register,
        control,
        setValue,
        formState: { errors },
        handleSubmit,
        watch,
    } = useForm({ defaultValues: filters });
    const sendRequest = async (data) => {
        const post_data = { ...data };
        Inertia.get(stocks.productHistory().url, post_data);
    };

    const updateValue = (item) => {
        const { product_id } = { ...item };
        setValue('product_id', product_id, { shouldDirty: true });
    };

    return (
        <>
            <form action="" className="" onSubmit={handleSubmit(sendRequest)}>
                <Row>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Product:</Form.Label>
                            <Form.Control
                                {...register('product_id')}
                                hidden={true}
                            />
                            <Controller
                                render={({ field }) => (
                                    <Select
                                        theme={(theme) => ({
                                            ...theme,
                                            borderRadius: 0,
                                            colors: {
                                                ...theme.colors,
                                                primary25: '#c27f69',
                                                primary: '#265c99b3',
                                            },
                                        })}
                                        {...field}
                                        defaultValue={product}
                                        options={products.data}
                                        onChange={(e) => {
                                            field.onChange(e);
                                            updateValue(e);
                                        }}

                                        getOptionValue={(option) =>
                                            option['product_id']
                                        }
                                        getOptionLabel={(option) =>
                                            option['name'] +
                                            ' ' +
                                            option['finish']
                                        }
                                    />
                                )}
                                control={control}
                                name={'product'}
                            />
                        </Form.Group>
                    </Col>
                    <Col md={3} lg={2}>
                        <Form.Group className="mb-3">
                            <Form.Label>Location:</Form.Label>
                            <Form.Select {...register('location')}>
                                <option value="">All Locations</option>
                                {locations.map(({ id, name }) => (
                                    <option key={id} value={id}>
                                        {name}
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                    </Col>
                    <Col lg={3}>
                        <Form.Group className="mb-3">
                            <Form.Label>&nbsp;</Form.Label>
                            <br />
                            <Button
                                size={'md'}
                                type={'submit'}
                                variant={'primary'}
                            >
                                <Icon icon={'andrsrxn:database-search'} />{' '}
                                &nbsp; Search
                            </Button>
                            &nbsp;
                            <Button
                                size={'md'}
                                variant={'white'}
                                onClick={() => sendRequest({})}
                            >
                                <Icon icon={'solar:restart-bold-duotone'} />{' '}
                                &nbsp; Reset
                            </Button>
                        </Form.Group>
                    </Col>
                </Row>
            </form>
        </>
    );
};
